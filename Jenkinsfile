pipeline {
  agent any

  environment {
    DOCKERHUB_USERNAME = credentials('dockerhub-username')
    DEPLOY_HOST = credentials('deploy-host')
  }

  options {
    skipDefaultCheckout(true)
    timestamps()
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '20'))
  }

  stages {
    stage('Checkout') {
      steps { checkout scm }
    }

    stage('Check deployment settings') {
      when { branch 'main' }
      steps {
        sh '''
          test -n "$DOCKERHUB_USERNAME" || { echo 'Create the dockerhub-username Jenkins credential.'; exit 1; }
          test -n "$DEPLOY_HOST" || { echo 'Create the deploy-host Jenkins credential.'; exit 1; }
        '''
      }
    }

    stage('Build image') {
      steps {
        sh 'docker build --pull -t docker.io/$DOCKERHUB_USERNAME/pipeline-web-app:$BUILD_NUMBER -t docker.io/$DOCKERHUB_USERNAME/pipeline-web-app:latest .'
      }
    }

    stage('Publish image') {
      when { branch 'main' }
      steps {
        withCredentials([usernamePassword(credentialsId: 'dockerhub-creds', usernameVariable: 'DH_USER', passwordVariable: 'DH_TOKEN')]) {
          sh '''
            set +x
            printf '%s' "$DH_TOKEN" | docker login --username "$DH_USER" --password-stdin
            docker push "docker.io/$DOCKERHUB_USERNAME/pipeline-web-app:$BUILD_NUMBER"
            docker push "docker.io/$DOCKERHUB_USERNAME/pipeline-web-app:latest"
            docker logout
          '''
        }
      }
    }

    stage('Deploy') {
      when { branch 'main' }
      steps {
        withCredentials([sshUserPrivateKey(credentialsId: 'deploy-ssh-key', keyFileVariable: 'SSH_KEY', usernameVariable: 'SSH_USER')]) {
          sh '''
            set -eu
            ssh -i "$SSH_KEY" -o StrictHostKeyChecking=yes "$SSH_USER@$DEPLOY_HOST" \
              "docker pull docker.io/$DOCKERHUB_USERNAME/pipeline-web-app:$BUILD_NUMBER && (docker rm -f pipeline-web-app >/dev/null 2>&1 || true) && docker run -d --restart unless-stopped --name pipeline-web-app -p 80:3000 docker.io/$DOCKERHUB_USERNAME/pipeline-web-app:$BUILD_NUMBER"
          '''
        }
      }
    }
  }

  post {
    always { sh 'docker image prune -f || true' }
    success { echo 'Pipeline completed successfully.' }
    failure { echo 'Pipeline failed. Review the stage output above.' }
  }
}
