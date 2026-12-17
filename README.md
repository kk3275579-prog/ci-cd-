# Automated CI/CD Pipeline for a Web Application

A small Node.js web app demonstrating a GitHub, Jenkins, and Docker workflow. Jenkins reads the `Jenkinsfile` from the public GitHub repository, builds a Docker image, and deploys the `main` branch locally as a container.

## Project files

- `src/server.js` serves the web page and `/health` endpoint.
- `Dockerfile` packages the web app into a container image.
- `Jenkinsfile` checks out the repository, builds the image, deploys `main`, and checks the health endpoint.
- `Dockerfile.jenkins` adds the Docker CLI and pipeline plugins to the official Jenkins image.
- `compose.yaml` starts Jenkins and an isolated Docker-in-Docker engine for this local demo.

## Run the web app directly

Requires Node.js 20 or newer.

    npm.cmd start

Open `http://localhost:3000`. The health endpoint is `http://localhost:3000/health`.

## Run Jenkins locally with Docker

Start Docker Desktop first, then in VS Code's PowerShell terminal run:

    docker compose up -d --build

The first startup downloads and builds the Jenkins image and may take several minutes. Open `http://localhost:8080` and unlock Jenkins with:

    docker exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword

Follow Jenkins' setup screen to create your administrator account. The required Git, GitHub Branch Source, Pipeline, and Docker Pipeline plugins are included in the custom image.

## Connect the public GitHub repository

Create a **Multibranch Pipeline** item in Jenkins and add this repository as the GitHub branch source:

    https://github.com/kk3275579-prog/ci-cd-

The repository is public, so Jenkins does not need a GitHub password or token to read it. In the job configuration, enable periodic branch indexing (for example, every minute), then save and run **Scan Multibranch Pipeline Now**. Jenkins will discover `main` and run the `Jenkinsfile`.

For a new commit, Jenkins checks out the code and builds a Docker image. On `main`, it replaces the local `pipeline-web-app` container and checks its health. View the deployed app at `http://localhost:3001`.

## Stop Jenkins

    docker compose down

This stops the containers while retaining the Jenkins configuration volume. Avoid `docker compose down -v` if you want to keep the Jenkins setup.

The Docker-in-Docker service in `compose.yaml` runs privileged so Jenkins can build and start containers. This configuration is intended for a local class demo, with its web ports bound to this computer only.
