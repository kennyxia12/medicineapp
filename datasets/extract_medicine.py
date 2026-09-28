"""Extract name, synonyms, and withdrawn columns from the small molecule parquet into medicine.csv.

Synonyms are written as a single "; "-separated string.
"""

from pathlib import Path

import pandas as pd

HERE = Path(__file__).parent
SRC = HERE / "small_molecule-00000-of-00001.parquet"
DST = HERE / "medicine.csv"
COLUMNS = ["name", "synonyms", "withdrawn"]


def join_synonyms(value) -> str:
    if value is None:
        return ""
    return "; ".join(str(s) for s in value if s)


def main() -> None:
    df = pd.read_parquet(SRC, columns=COLUMNS)
    df["synonyms"] = df["synonyms"].map(join_synonyms)
    df.to_csv(DST, index=False)
    print(f"{SRC.name} -> {DST.name} ({len(df)} rows)")


if __name__ == "__main__":
    main()
