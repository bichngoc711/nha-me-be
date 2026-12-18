START nest start system-service --debug --watch
timeout 5
START nest start api-gateway --debug --watch
timeout 5
START nest start users-service --debug --watch
timeout 5
START nest start medical-referenced-service --debug --watch
timeout 5
START nest start mothers-service --debug --watch
timeout 5
START nest start children-service --debug --watch
timeout 5
START nest start notifications-service --debug --watch