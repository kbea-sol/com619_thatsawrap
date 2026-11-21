#image to use as skeleton
FROM python:3.13-slim

#in app dir
WORKDIR /usr/src/app

#install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade -r requirements.txt \
    && mkdir -p src

#and copy application files in
COPY src ./src

ENV PYTHONPATH=/usr/src/app

#Open port 3001 for comms
EXPOSE 3001

#and set entrypoint
CMD ["python", "./src/server.py"]