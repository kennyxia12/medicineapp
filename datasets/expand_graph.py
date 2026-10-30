from neo4j import GraphDatabase

URI = "bolt://localhost:7687"
AUTH = ("neo4j", "12345678")

food = ['Ginkgo Biloba', 'Saw Palmetto', 'Green Tea', 'Cranberry Juice', 'Calcium Carbonate', 'Soy Protein', 'Grapefruit Juice', 'Alcohol']
supplement = ['Ginkgo Biloba', 'Saw Palmetto', 'Fish Oil (Omega-3)', 'Potassium Supplement']

macrolides = ['Clarithromycin', 'Erythromycin', 'Fidaxomicin']
ace_inhibitors = ['Lisinopril', 'Benazepril', 'Enalapril', 'Ramipril', 'Captopril']
alpha_blockers = ['Tamsulosin', 'Doxazosin', 'Terazosin', 'Alfuzosin', 'Silodosin', 'Prazosin']
oral_contraceptives = ['Levonorgestrel', 'Ethinyl Estradiol', 'Norethindrone', 'Norgestimate', 'Drospirenone', 'Desogestrel']
proton_pump_inhibitors = ['Omeprazole', 'Esomeprazole', 'Lansoprazole', 'Pantoprazole', 'Rabeprazole', 'Dexlansoprazole']
contrast_dye = ['Iohexol', 'Iodixanol', 'Iopamidol', 'Ioversol', 'Iopromide', 'Iomeprol', 'Ioxilan', 'Iobitridol']
beta_blockers = ['Propranolol', 'Metoprolol', 'Atenolol', 'Bisoprolol', 'Nebivolol', 'Acebutolol', 'Esmolol']
thiazide_diuretics = ['Hydrochlorothiazide', 'Chlorthalidone', 'Indapamide', 'Metolazone', 'Chlorothiazide', 'Bendroflumethiazide', 'Methyclothiazide']

Trimethoprim_Sulfamethoxazole = ['Trimethoprim', 'Sulfamethoxazole']

macrolides_name = 'Macrolides (e.g., Clarithromycin)'
ace_inhibitors_name = 'ACE Inhibitors (e.g., Lisinopril)'
Trimethoprim_Sulfamethoxazole_name = 'Trimethoprim/Sulfamethoxazole'
alpha_blockers_name = 'Alpha-blockers (e.g., Doxazosin)'
oral_contraceptives_name = 'Oral Contraceptives'
proton_pump_inhibitors_name = 'Proton Pump Inhibitors (e.g., Omeprazole)'
contrast_dye_name = 'Contrast Dye (Iodinated)'
beta_blockers_name = 'Beta-Blockers (e.g., Propranolol)'
thiazide_diuretics_name = 'Thiazide Diuretics (e.g., HCTZ)'

food_name = 'Food'
supplement_name = 'Supplement'

# (members, category node name)
CATEGORIES = [
    (food, food_name),
    (supplement, supplement_name),
    (macrolides, macrolides_name),
    (ace_inhibitors, ace_inhibitors_name),
    (alpha_blockers, alpha_blockers_name),
    (oral_contraceptives, oral_contraceptives_name),
    (proton_pump_inhibitors, proton_pump_inhibitors_name),
    (contrast_dye, contrast_dye_name),
    (beta_blockers, beta_blockers_name),
    (thiazide_diuretics, thiazide_diuretics_name),
    (Trimethoprim_Sulfamethoxazole, Trimethoprim_Sulfamethoxazole_name),
]

EXPAND_QUERY = """
UNWIND $rows AS row
MERGE (c:Drug {key: toLower(trim(row.category))})
  ON CREATE SET c.name = trim(row.category)
SET c:Category
WITH c, row
UNWIND row.members AS member
MERGE (m:Drug {key: toLower(trim(member))})
  ON CREATE SET m.name = trim(member)
MERGE (m)-[:IS_A]->(c)
"""


def main() -> None:
    rows = [{"category": name, "members": members} for members, name in CATEGORIES]

    with GraphDatabase.driver(URI, auth=AUTH) as driver:
        driver.verify_connectivity()
        driver.execute_query(EXPAND_QUERY, rows=rows)

        records, _, _ = driver.execute_query(
            "MATCH (m)-[:IS_A]->(c:Category) RETURN c.name AS category, count(m) AS members ORDER BY category"
        )
        for r in records:
            print(f"{r['category']}: {r['members']}")


if __name__ == "__main__":
    main()
