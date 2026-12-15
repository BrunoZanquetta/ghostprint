-- Ghostprint — MySQL / MariaDB schema
-- Import via phpMyAdmin (Hostinger hPanel > Databases > phpMyAdmin > Import).

CREATE TABLE IF NOT EXISTS gp_visitors (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  fp_hmac     CHAR(64)        NOT NULL,          -- HMAC-SHA256(pepper, client SHA-256). Never the raw value.
  visits      INT UNSIGNED    NOT NULL DEFAULT 1,
  first_seen  INT UNSIGNED    NOT NULL,          -- unix epoch
  last_seen   INT UNSIGNED    NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_fp (fp_hmac)
) ENGINE=InnoDB DEFAULT CHARSET=ascii COLLATE=ascii_bin;

-- Anonymous aggregate: how many distinct fingerprints share each signal value.
CREATE TABLE IF NOT EXISTS gp_signals (
  signal_id   VARCHAR(16)     NOT NULL,
  value_hmac  CHAR(64)        NOT NULL,
  hits        INT UNSIGNED    NOT NULL DEFAULT 0,
  PRIMARY KEY (signal_id, value_hmac)
) ENGINE=InnoDB DEFAULT CHARSET=ascii COLLATE=ascii_bin;

-- Fixed-window rate limiting keyed by a truncated HMAC of the IP (the IP itself is never stored).
CREATE TABLE IF NOT EXISTS gp_ratelimit (
  ip_key      CHAR(32)        NOT NULL,
  window_start INT UNSIGNED   NOT NULL,
  hits        INT UNSIGNED    NOT NULL DEFAULT 0,
  PRIMARY KEY (ip_key)
) ENGINE=InnoDB DEFAULT CHARSET=ascii COLLATE=ascii_bin;
