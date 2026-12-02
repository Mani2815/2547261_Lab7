pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    environment {
        CI = 'true'
        NODE_ENV = 'production'
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'Stage 1: Checking out source code from GitHub...'
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                echo 'Stage 2: Installing Node.js dependencies cleanly...'
                sh 'npm ci'
            }
        }

        stage('Build') {
            steps {
                echo 'Stage 3: Building React + Vite frontend production bundle...'
                sh 'npm run build'
            }
        }

        stage('Test') {
            steps {
                echo 'Stage 4: Running automated Jest and Supertest suite...'
                sh 'npm test'
            }
        }

        stage('Deploy') {
            steps {
                echo 'Stage 5: Triggering Render deployment using stored Jenkins credentials...'
                withCredentials([string(credentialsId: 'render-deploy-hook', variable: 'RENDER_DEPLOY_HOOK')]) {
                    sh '''
                        set +x
                        if [ -z "$RENDER_DEPLOY_HOOK" ]; then
                          echo "Error: Jenkins credential render-deploy-hook is empty."
                          exit 1
                        fi
                        curl -fsS -X POST "$RENDER_DEPLOY_HOOK"
                        echo ""
                        echo "Render deployment triggered successfully."
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'CI/CD Pipeline completed successfully: Build, Tests, and Deployment succeeded.'
        }
        failure {
            echo 'CI/CD Pipeline failed. Deployment was skipped or aborted.'
        }
    }
}
