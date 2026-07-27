-- Reference schema for a production database (Postgres syntax).
-- The app currently reads/writes data/db.json (see lib/store.js). When
-- you're ready for real persistent, multi-user writes on Vercel, create
-- a Postgres database (Vercel Postgres, Neon, or Supabase all work),
-- run this file against it, load data/db.json's arrays into the matching
-- tables, and rewrite the functions in lib/store.js to run SQL queries
-- instead of reading/writing the JSON file. Everything that calls
-- lib/store.js (pages, API routes) stays the same.

CREATE TABLE offices (
  code        VARCHAR(5)  PRIMARY KEY,
  name        TEXT        NOT NULL
);

CREATE TABLE particulars (
  id            VARCHAR(10) PRIMARY KEY,   -- e.g. 'DS67'
  office_code   VARCHAR(5)  REFERENCES offices(code),
  code          VARCHAR(5)  NOT NULL,
  name          TEXT        NOT NULL,
  uacs_account  VARCHAR(20),               -- current UACS revenue code
  old_account   VARCHAR(10),                -- pre-UACS legacy code, kept for audit trail
  fixed_fee     NUMERIC(14,2)
);

CREATE TABLE users (
  username        VARCHAR(20) PRIMARY KEY,
  name            TEXT        NOT NULL,
  position         TEXT,
  office_code     VARCHAR(5)  REFERENCES offices(code),
  access_level    SMALLINT    NOT NULL DEFAULT 3,  -- 1=admin, 2=cashier/supervisor, 3=collecting officer
  supervisor      VARCHAR(20) REFERENCES users(username),
  bond_no         VARCHAR(20),
  password_hash   TEXT        NOT NULL   -- scrypt "salt:hash", see lib/auth.js
);

CREATE TABLE collections (
  id                BIGSERIAL PRIMARY KEY,
  or_number         BIGINT      NOT NULL UNIQUE,   -- sequential Official Receipt number
  or_date           DATE        NOT NULL,
  payor             TEXT        NOT NULL,
  office_code       VARCHAR(5)  REFERENCES offices(code),
  total             NUMERIC(14,2) NOT NULL,
  depository_bank   VARCHAR(10),
  check_no          VARCHAR(15),
  check_date        DATE,
  collector         VARCHAR(20) REFERENCES users(username),
  cashier           VARCHAR(20) REFERENCES users(username),
  printed           BOOLEAN     DEFAULT FALSE,
  voided            BOOLEAN     DEFAULT FALSE,
  created_at        TIMESTAMPTZ DEFAULT now()
);

-- Up to 4 fee line items per OR in the legacy system; normalized here
-- instead of the old fixed CODE100/AMOUNT1..CODE400/AMOUNT4 columns.
CREATE TABLE collection_line_items (
  id              BIGSERIAL PRIMARY KEY,
  collection_id   BIGINT      REFERENCES collections(id) ON DELETE CASCADE,
  particular_id   VARCHAR(10) REFERENCES particulars(id),
  amount          NUMERIC(14,2) NOT NULL
);

CREATE TABLE application_types (
  no          INTEGER     PRIMARY KEY,
  description TEXT        NOT NULL,
  office_code VARCHAR(5)  REFERENCES offices(code),
  acct        INTEGER
);

-- Report of Collections and Deposits: how cash collected was remitted
-- to the bank, broken down by (legacy) account code.
CREATE TABLE bank_transmittals (
  id            BIGSERIAL PRIMARY KEY,
  rep_no        VARCHAR(10),
  prov_code     VARCHAR(10),
  br_code       VARCHAR(10),
  agy_code      VARCHAR(10),
  dep_date      DATE,
  dep_no        VARCHAR(5),
  coll_code     VARCHAR(5),
  fund_code     VARCHAR(5),
  amount        NUMERIC(16,2)
);

-- Official Receipt booklet series - which starting numbers belong to
-- which pre-printed booklet series. Mostly historical once the app
-- controls OR numbering itself via or_number's sequence/identity column.
CREATE TABLE or_booklets (
  series          INTEGER PRIMARY KEY,
  start_numbers   INTEGER[]
);

CREATE INDEX idx_collections_or_date ON collections(or_date);
CREATE INDEX idx_collections_office ON collections(office_code);
CREATE INDEX idx_collections_payor ON collections USING gin (to_tsvector('simple', payor));
