import * as schema from "./schema";

export function getDb(): any {
  return {
    select: () => ({ from: () => [] }),
    insert: () => ({ values: () => ({ returning: () => [] }) }),
    delete: () => ({ where: () => [] }),
  };
}
