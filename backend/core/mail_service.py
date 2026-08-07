import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from dotenv import load_dotenv

load_dotenv()

# When ENABLED is false, every email is printed to the console instead of sent.
# Flip MAIL_ENABLED=true and set SMTP_* vars to send real emails.
ENABLED = os.getenv("MAIL_ENABLED", "false").lower() in ("1", "true", "yes")
SMTP_HOST = os.getenv("SMTP_HOST", "")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
MAIL_FROM = os.getenv("MAIL_FROM", SMTP_USER or "noreply@shortlink.app")


def send_mail(to_email: str, subject: str, text: str = "", html: str = "") -> bool:
    if not ENABLED:
        print("\n" + "=" * 60)
        print(f"[EMAIL - PRINT MODE]")
        print(f"  To:      {to_email}")
        print(f"  Subject: {subject}")
        print(f"  Body:    {text}")
        print("=" * 60)
        return True

    if not SMTP_HOST or not SMTP_USER or not SMTP_PASSWORD:
        print(f"[email] MAIL_ENABLED but no SMTP config — skipping email to {to_email}")
        return False

    if not html:
        html = (
            "<div style='font-family:sans-serif;padding:24px;'>"
            f"<h2 style='color:#4f46e5'>{subject}</h2>"
            f"<p style='line-height:1.6;color:#333'>{text}</p>"
            "</div>"
        )

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = MAIL_FROM
    msg["To"] = to_email
    msg.attach(MIMEText(text, "plain"))
    msg.attach(MIMEText(html, "html"))

    try:
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.ehlo()
            server.starttls()
            server.login(SMTP_USER, SMTP_PASSWORD)
            server.sendmail(MAIL_FROM, [to_email], msg.as_string())
        return True
    except Exception as exc:
        print(f"[email] send failed to {to_email}: {exc}")
        return False