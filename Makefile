build:
	docker build --platform=linux/amd64 --build-arg VITE_API_BASE_URL=http://localhost:30080/api/v1/lms -t sugamdocker35/lms-ui:v2.0.3 .

docker-run:
	docker run -p 8080:80 sugamdocker35/lms-ui:v2.0.3

push:
	docker push sugamdocker35/lms-ui:v2.0.3

run:
	npm run dev

clean:
	docker rmi -f sugamdocker35/lms-ui:v2.0.0

.PHONY: build docker-run push run clean
