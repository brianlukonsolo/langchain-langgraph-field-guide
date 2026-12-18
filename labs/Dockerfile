FROM python:3.12-slim
WORKDIR /course
COPY requirements.lock ./
RUN pip install --no-cache-dir -r requirements.lock
COPY labs ./labs
COPY tests ./tests
RUN useradd --create-home learner && chown -R learner:learner /course
USER learner
CMD ["python", "-m", "labs.capstone"]
