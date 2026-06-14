import sqlite3
from datetime import datetime
from pathlib import Path

DB_PATH = Path(__file__).parent / "predictions.db"


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_conn() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS predictions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT NOT NULL,
                machine_type TEXT NOT NULL,
                filename TEXT NOT NULL,
                label TEXT NOT NULL,
                confidence REAL NOT NULL,
                normal_prob REAL NOT NULL,
                abnormal_prob REAL NOT NULL
            )
        """)
        conn.commit()


def insert_prediction(machine_type, filename, label, confidence, normal_prob, abnormal_prob):
    with get_conn() as conn:
        conn.execute(
            """INSERT INTO predictions
               (timestamp, machine_type, filename, label, confidence, normal_prob, abnormal_prob)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (datetime.now().isoformat(timespec="seconds"), machine_type, filename,
             label, confidence, normal_prob, abnormal_prob),
        )
        conn.commit()


def get_history(limit: int = 50, machine_type: str | None = None, label: str | None = None):
    conditions, params = [], []
    if machine_type and machine_type.lower() != "all":
        conditions.append("LOWER(machine_type) = LOWER(?)")
        params.append(machine_type)
    if label and label.lower() != "all":
        conditions.append("LOWER(label) = LOWER(?)")
        params.append(label)

    q = "SELECT * FROM predictions"
    if conditions:
        q += " WHERE " + " AND ".join(conditions)
    q += " ORDER BY timestamp DESC LIMIT ?"
    params.append(limit)

    with get_conn() as conn:
        return [dict(r) for r in conn.execute(q, params).fetchall()]


def get_stats():
    with get_conn() as conn:
        total         = conn.execute("SELECT COUNT(*) FROM predictions").fetchone()[0]
        abnormal      = conn.execute("SELECT COUNT(*) FROM predictions WHERE label='ABNORMAL'").fetchone()[0]
        normal        = conn.execute("SELECT COUNT(*) FROM predictions WHERE label='NORMAL'").fetchone()[0]
        faults_today  = conn.execute(
            "SELECT COUNT(*) FROM predictions WHERE label='ABNORMAL' AND DATE(timestamp)=DATE('now')"
        ).fetchone()[0]
        analysed_today = conn.execute(
            "SELECT COUNT(*) FROM predictions WHERE DATE(timestamp)=DATE('now')"
        ).fetchone()[0]
        machines = conn.execute("""
            SELECT machine_type,
                   COUNT(*) AS total,
                   SUM(CASE WHEN label='ABNORMAL' THEN 1 ELSE 0 END) AS abnormal,
                   ROUND(AVG(confidence), 2) AS avg_confidence
            FROM predictions
            GROUP BY machine_type
        """).fetchall()
        return {
            "total":          total,
            "abnormal":       abnormal,
            "normal":         normal,
            "faults_today":   faults_today,
            "analysed_today": analysed_today,
            "machines":       [dict(m) for m in machines],
        }


def get_machine_status():
    """Latest prediction + upload count per machine type."""
    machine_types = ["fan", "pump", "slider", "valve"]
    result = []
    with get_conn() as conn:
        for mt in machine_types:
            latest = conn.execute(
                "SELECT * FROM predictions WHERE machine_type=? ORDER BY timestamp DESC LIMIT 1",
                (mt,),
            ).fetchone()
            total = conn.execute(
                "SELECT COUNT(*) FROM predictions WHERE machine_type=?", (mt,)
            ).fetchone()[0]
            result.append({
                "machine_type":  mt,
                "latest":        dict(latest) if latest else None,
                "total_uploads": total,
            })
    return result


def get_daily_stats(days: int = 7):
    """Per-day, per-machine anomaly counts for the last N days."""
    with get_conn() as conn:
        rows = conn.execute("""
            SELECT DATE(timestamp) AS day,
                   machine_type,
                   COUNT(*) AS total,
                   SUM(CASE WHEN label='ABNORMAL' THEN 1 ELSE 0 END) AS abnormal
            FROM predictions
            WHERE DATE(timestamp) >= DATE('now', ? || ' days')
            GROUP BY day, machine_type
            ORDER BY day ASC
        """, (f"-{days - 1}",)).fetchall()
        return [dict(r) for r in rows]
