FROM node:24-bookworm-slim AS tests
WORKDIR /checks
RUN npm install --ignore-scripts --no-audit --no-fund @firebase/rules-unit-testing@5 firebase@12
FROM scratch AS emulator
ADD https://storage.googleapis.com/firebase-preview-drop/emulator/cloud-firestore-emulator-v1.23.0.jar /checks/firestore.jar
FROM eclipse-temurin:25-jre
COPY --from=tests /usr/local/bin/node /usr/local/bin/node
COPY --from=tests /checks /checks
COPY --from=emulator /checks/firestore.jar /checks/firestore.jar
WORKDIR /checks
CMD ["sh", "-c", "java -jar firestore.jar --host 127.0.0.1 --port 8080 --project_id demo-vivero & node /checks/test.mjs"]
