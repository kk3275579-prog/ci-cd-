# Automated CI/CD Pipeline for a Web Application

A minimal end-to-end example using GitHub, Jenkins, Docker, and a small Node.js web app. A push or pull request triggers checkout and a Docker image build. A push to `main` also publishes versioned and `latest` images to Docker Hub, then updates a Linux Docker host over SSH.

## Project layout

    src/server.js       Web app and /health endpoint
    Dockerfile          Container image definition
    Jenkinsfile         CI/CD stages

## Run locally

Requires Node.js 20 or newer and Docker.

    npm start

Visit http://localhost:3000 and http://localhost:3000/health.

To build and run the container:

    docker build -t pipeline-web-app .
    docker run --rm -p 3000:3000 pipeline-web-app

## Jenkins setup

1. Use a recent Jenkins LTS with the GitHub Branch Source, Pipeline, Credentials Binding, and SSH credential support. Create a **Multibranch Pipeline** job pointed at this GitHub repository and enable branch discovery. The Jenkins agent needs Git and Docker CLI access to a Docker daemon.
2. Configure the GitHub Branch Source webhook integration (or GitHub webhook) to notify Jenkins at `https://JENKINS_URL/github-webhook/`. Use HTTPS and your normal Jenkins authentication controls.
3. Add these Jenkins credentials:
   - `dockerhub-creds`: Docker Hub username and an access token with permission to push to the target repository.
   - `dockerhub-username`: Secret text credential containing the Docker Hub account name that owns `pipeline-web-app`.
   - `deploy-host`: Secret text credential containing the deployment host's DNS name or IP address.
   - `deploy-ssh-key`: SSH private key for an account on the deployment host. Pin the host key in the Jenkins agent's `known_hosts` so strict host checking succeeds.
4. On the deployment host, install Docker and allow the deployment account to run Docker commands. Permit inbound TCP port 80, or change the published port in the Jenkinsfile.

For a private Docker Hub repository, configure the deployment host to authenticate to Docker Hub before running the job. Do not put tokens, private keys, or host credentials in the repository.

## Pipeline flow

    GitHub push or pull request
              |
              v
    Jenkins: checkout -> Docker build
              |
              +-- all branches: report build result
              +-- main: push BUILD_NUMBER and latest tags -> SSH deploy

The deploy stage replaces the container named `pipeline-web-app` on the remote host. Adapt the service name, port, image repository, branch name, and deployment strategy for your environment. For production, consider adding health-checked rollout and rollback steps.
