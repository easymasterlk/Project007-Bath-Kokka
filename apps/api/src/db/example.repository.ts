/**
 * Repository layer example. TEMPORARY IN-MEMORY FIXTURE ONLY.
 * It makes no D1 calls and contains no customer or production data.
 */
export type ExampleRecord = {
  id: string;
  message: string;
};

const records = new Map<string, ExampleRecord>([
  ['welcome', { id: 'welcome', message: 'Bath Kokka example API is working.' }],
]);

export async function findExampleById(id: string): Promise<ExampleRecord | null> {
  return records.get(id) ?? null;
}
