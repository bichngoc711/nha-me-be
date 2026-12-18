        psql -v ON_ERROR_STOP=1 -h database-system-service -U "$$POSTGRES_USER" -d "System service" <<'SQL'
        INSERT INTO public.configuration ("ID", host, port, name) VALUES
          (1, 'localhost', 3002, 'children-service'),
          (2, 'localhost', 3003, 'medical-referenced-service'),
          (3, 'localhost', 3004, 'mothers-service'),
          (4, 'localhost', 3005, 'notifications-service'),
          (5, 'localhost', 3008, 'users-service'),
          (6, 'localhost', 3007, 'social-media-service')
        ON CONFLICT ("ID") DO UPDATE SET
          host = EXCLUDED.host,
          port = EXCLUDED.port,
          name = EXCLUDED.name;
        SQL