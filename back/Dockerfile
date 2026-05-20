FROM golang:1.22-alpine AS build
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o /out/allpro ./cmd/api

FROM gcr.io/distroless/static:nonroot
WORKDIR /
COPY --from=build /out/allpro /allpro
EXPOSE 8080
USER nonroot:nonroot
ENTRYPOINT ["/allpro"]
