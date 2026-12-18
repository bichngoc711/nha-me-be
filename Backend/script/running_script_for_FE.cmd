START /B nest start system-service
timeout 5
START /B nest start api-gateway
timeout 5
START /B nest start users-service
timeout 5
START /B nest start medical-referenced-service
timeout 5
START /B nest start mothers-service
timeout 5
START /B nest start children-service
timeout 5
START /B nest start notifications-service