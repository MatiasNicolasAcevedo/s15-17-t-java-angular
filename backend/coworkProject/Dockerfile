# Imagen del back, la misma para local y producción. Variables: docs/DEPLOY.md
FROM eclipse-temurin:21.0.13.1_2-jdk-alpine-3.24 AS build
WORKDIR /app
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN sh ./mvnw -B -q dependency:go-offline
COPY lombok.config ./
COPY src/ src/
# Los tests necesitan Docker: se corren con scripts/verify.sh, no acá
RUN sh ./mvnw -B -q package -DskipTests \
  && java -Djarmode=tools -jar target/coworkProject-0.0.1-SNAPSHOT.jar extract --layers --launcher --destination layers

FROM eclipse-temurin:21.0.13.1_2-jre-alpine-3.24
RUN adduser -D -H -u 10001 app
WORKDIR /app
# De lo que menos cambia a lo que más: un cambio de código no vuelve a subir las dependencias
COPY --from=build /app/layers/dependencies/ ./
COPY --from=build /app/layers/spring-boot-loader/ ./
COPY --from=build /app/layers/snapshot-dependencies/ ./
COPY --from=build /app/layers/application/ ./
USER app
ENV PORT=8080 JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75"
EXPOSE 8080
HEALTHCHECK --interval=5s --timeout=3s --start-period=60s --retries=5 \
  CMD wget -qO /dev/null "http://127.0.0.1:$PORT/v1/api/render/health" || exit 1
ENTRYPOINT ["java", "org.springframework.boot.loader.launch.JarLauncher"]
