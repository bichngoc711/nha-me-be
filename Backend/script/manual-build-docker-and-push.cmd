docker build . -f .\apps\api-gateway\Dockerfile -t api-gateway
docker build . -f .\apps\children-service\Dockerfile -t children-service
docker build . -f .\apps\medical-referenced-service\Dockerfile -t medical-referenced-service
docker build . -f .\apps\mothers-service\Dockerfile -t mothers-service
docker build . -f .\apps\notifications-service\Dockerfile -t notifications-service
docker build . -f .\apps\users-service\Dockerfile -t users-service

docker tag api-gateway dinhhoanghai/api-gateway
docker tag children-service dinhhoanghai/children-service
docker tag medical-referenced-service dinhhoanghai/medical-referenced-service
docker tag mothers-service dinhhoanghai/mother-service
docker tag notifications-service dinhhoanghai/notification-service
docker tag users-service dinhhoanghai/user-service

docker push dinhhoanghai/api-gateway
docker push dinhhoanghai/children-service
docker push dinhhoanghai/medical-referenced-service
docker push dinhhoanghai/mother-service
docker push dinhhoanghai/notification-service
docker push dinhhoanghai/user-service