"""Upload the checked-out site to the WPX account's restricted directory."""

import os
from pathlib import Path
import re
import subprocess


def quote(value):
    if any(char in value for char in "\r\n\0"):
        raise ValueError("SFTP settings must not contain line breaks or NUL bytes")
    return '"' + value.replace('\\', '\\\\').replace('"', '\\"').replace('$', '\\$').replace('`', '\\`') + '"'


def main():
    required = ["WPX_SFTP_HOST", "WPX_SFTP_USERNAME", "WPX_SFTP_PASSWORD"]
    missing = [name for name in required if not os.environ.get(name)]
    if missing:
        raise SystemExit("Missing GitHub Actions settings: " + ", ".join(missing))
    host = os.environ["WPX_SFTP_HOST"]
    port = os.environ.get("WPX_SFTP_PORT", "2222")
    if not re.fullmatch(r"[A-Za-z0-9.-]+", host):
        raise SystemExit("WPX_SFTP_HOST must be a hostname without sftp:// or a path")
    if not port.isdigit() or not 1 <= int(port) <= 65535:
        raise SystemExit("WPX_SFTP_PORT must be a valid port number")
    root = Path(__file__).resolve().parents[2]
    if not (root / "index.php").is_file():
        raise SystemExit("Site index.php is missing; refusing to deploy")

    excludes = [".git/", ".github/", ".git*", ".DS_Store", "Thumbs.db",
                ".idea/", ".vscode/", "node_modules/", "docs/", "references/",
                ".env*", "*.pem", "*.key", "README.md", "AGENTS.md",
                "package.json", "package-lock.json", "_resources/scss/", "*.map"]
    mirror = ["mirror", "--reverse", "--verbose", "--parallel=4"]
    if os.environ.get("DRY_RUN", "true") == "true":
        mirror.append("--dry-run")
    for pattern in excludes:
        mirror.extend(["--exclude-glob", quote(pattern)])
    mirror.extend(["./", quote(os.environ.get("WPX_REMOTE_DIR", "."))])
    commands = [
        "set cmd:fail-exit true",
        "set net:max-retries 2",
        "set net:timeout 20",
        "set net:reconnect-interval-base 5",
        "set sftp:auto-confirm yes",
        'set sftp:connect-program "ssh -a -x -o HostKeyAlgorithms=+ssh-rsa"',
        "open --env-password --user " + quote(os.environ["WPX_SFTP_USERNAME"])
        + " -p " + port + " " + quote("sftp://" + host),
        "pwd",
        " ".join(mirror),
        "bye",
    ]
    env = os.environ.copy()
    env["LFTP_PASSWORD"] = env.pop("WPX_SFTP_PASSWORD")
    subprocess.run(["lftp"], input="\n".join(commands) + "\n", text=True,
                   cwd=root, env=env, check=True)


if __name__ == "__main__":
    main()
