FROM python:3.12-slim

WORKDIR /usr/src/app

# copy requirements and install
COPY requirements.txt ./
RUN pip install --no-cache-dir --upgrade -r requirements.txt

# copy source code
COPY src/ ./src/

EXPOSE 3001

CMD ["python", "src/server.py"]
