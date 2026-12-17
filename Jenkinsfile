pipeline {
  agent any

  options {
    timestamps()
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '20'))
  }

  stages {
    stage('Checkout') {
      steps { checkout scm }
    }

    stage('Build Docker image') {
      steps {
        sh 'docker build --pull -t pipeline-web-app:$BUILD_NUMBER -t pipeline-web-app:latest .'
      }
    }

    stage('Deploy on main') {
      when { branch 'main' }
      steps {
        sh '''
          docker rm -f pipeline-web-app >/dev/null 2>&1 || true
          docker run -d --restart unless-stopped --name pipeline-web-app -p 3001:3000 pipeline-web-app:$BUILD_NUMBER
        '''
      }
    }

    stage('Check deployment') {
      when { branch 'main' }
      steps {
        sh '''
          for attempt in $(seq 1 20); do
            if curl -fsS http://docker:3001/health; then exit 0; fi
            sleep 2
          done
          exit 1
        '''
      }
    }
  }

  post {
    always { sh 'docker image prune -f || true' }
    success { echo 'Pipeline completed successfully.' }
    failure { echo 'Pipeline failed. Review the stage output above.' }
  }
}
