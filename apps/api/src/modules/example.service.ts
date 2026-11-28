/** Service layer example: coordinates data lookup without HTTP details. */
import { findExampleById } from '../db/example.repository';

export async function getExample(id: string) {
  return findExampleById(id);
}
