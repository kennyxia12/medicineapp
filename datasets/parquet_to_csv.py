"""Convert parquet files to CSV.

Usage:
    python parquet_to_csv.py                  # convert every .parquet in this folder
    python parquet_to_csv.py input.parquet    # convert a specific file
    python parquet_to_csv.py input.parquet -o output.csv
"""

import argparse
from pathlib import Path

import pandas as pd


def convert(src: Path, dst: Path | None = None) -> Path:
    dst = dst or src.with_suffix(".csv")
    df = pd.read_parquet(src)
    df.to_csv(dst, index=False)
    print(f"{src.name} -> {dst.name} ({len(df)} rows, {len(df.columns)} columns)")
    return dst


def main() -> None:
    parser = argparse.ArgumentParser(description="Convert parquet files to CSV.")
    parser.add_argument("input", nargs="?", type=Path, help="parquet file (default: all in this folder)")
    parser.add_argument("-o", "--output", type=Path, help="output CSV path (single-file mode only)")
    args = parser.parse_args()

    if args.input:
        convert(args.input, args.output)
    else:
        files = sorted(Path(__file__).parent.glob("*.parquet"))
        if not files:
            print("No .parquet files found.")
        for f in files:
            convert(f)


if __name__ == "__main__":
    main()
