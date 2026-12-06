
export type Bindings = {
  DB: D1Database;
  APP_ENV?: string;
  FIREBASE_PROJECT_ID?: string;
};

export type AppEnv = {
  Bindings: Bindings;
};
