#!/usr/bin/env python
"""Publica os Data Docs do Great Expectations no object storage.

Os HTMLs são gerados no site local do GX e copiados para
`s3://lakehouse/_quality/data_docs/`. O nginx do profile `quality` serve a
mesma árvore local em `127.0.0.1:8087` para inspeção administrativa.
"""

from __future__ import annotations

import mimetypes
import os
from datetime import datetime, timezone
from pathlib import Path

import boto3
import great_expectations as gx
from botocore.client import Config

GX_ROOT = os.environ.get("GX_ROOT", "/opt/quality")
SITE_DIR = Path(GX_ROOT) / "gx" / "uncommitted" / "data_docs" / "local_site"
S3_ENDPOINT = os.environ.get("S3_ENDPOINT", "http://minio:9000")
S3_ACCESS_KEY = os.environ.get("S3_ACCESS_KEY", "minio")
S3_SECRET_KEY = os.environ.get("S3_SECRET_KEY", "minio-lab-secret")
S3_BUCKET = os.environ.get("S3_BUCKET", "lakehouse")
S3_PREFIX = os.environ.get("S3_PREFIX", "_quality/data_docs")


def main() -> int:
    context = gx.get_context(mode="file", project_root_dir=GX_ROOT)
    paths = context.build_data_docs()
    print(f"publish-data-docs: construído {paths}")

    if not SITE_DIR.is_dir():
        print(f"publish-data-docs: site ausente em {SITE_DIR}")
        return 1

    client = boto3.client(
        "s3",
        endpoint_url=S3_ENDPOINT,
        aws_access_key_id=S3_ACCESS_KEY,
        aws_secret_access_key=S3_SECRET_KEY,
        region_name="us-east-1",
        config=Config(s3={"addressing_style": "path"}),
    )

    total = 0
    for file in sorted(SITE_DIR.rglob("*")):
        if not file.is_file():
            continue
        key = f"{S3_PREFIX}/{file.relative_to(SITE_DIR).as_posix()}"
        content_type = mimetypes.guess_type(file.name)[0] or "application/octet-stream"
        client.put_object(
            Bucket=S3_BUCKET,
            Key=key,
            Body=file.read_bytes(),
            ContentType=content_type,
        )
        total += 1

    manifest = (
        '{"generated_at":"'
        + datetime.now(timezone.utc).isoformat()
        + '","files":'
        + str(total)
        + "}"
    )
    client.put_object(
        Bucket=S3_BUCKET,
        Key=f"{S3_PREFIX}/manifest.json",
        Body=manifest.encode(),
        ContentType="application/json",
    )

    print(f"publish-data-docs: ok ({total} arquivos em s3://{S3_BUCKET}/{S3_PREFIX})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
