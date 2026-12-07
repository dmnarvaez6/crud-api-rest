# CRUD de Usuarios con API REST

Aplicación web desarrollada con HTML, CSS y JavaScript que consume la API pública JSONPlaceholder para implementar las operaciones CRUD (Create, Read, Update y Delete).

## Características

- Consultar usuarios (GET)
- Crear usuarios (POST)
- Actualizar usuarios (PUT)
- Eliminar usuarios (DELETE)
- Actualización dinámica del DOM
- Validación de formularios
- Despliegue mediante Docker y Nginx

## Tecnologías utilizadas

- HTML5
- CSS3
- JavaScript
- Fetch API
- JSONPlaceholder
- Docker
- Nginx
- Git y GitHub

## Estructura del proyecto

```text
crud-api-rest/
│
├── index.html
├── Dockerfile
├── .dockerignore
├── README.md
│
├── css/
│   └── estilos.css
│
├── js/
│   └── app.js
│
└── Evidencias/
```

## API utilizada

```text
https://jsonplaceholder.typicode.com/users
```

## Ejecución local

Abrir el proyecto con Visual Studio Code y ejecutar:

```text
index.html
```

o utilizar Live Server.

## Ejecución mediante Docker

### 1. Construir la imagen

```bash
docker build -t crud-api-rest:1.0 .
```

### 2. Verificar la imagen creada

```bash
docker images
```

### 3. Crear y ejecutar el contenedor

```bash
docker run -d -p 8080:80 --name crud-usuarios crud-api-rest:1.0
```

### 4. Verificar el contenedor

```bash
docker ps
```

### 5. Abrir la aplicación

```text
http://localhost:8080
```

## Comandos útiles de Docker

### Ver contenedores activos

```bash
docker ps
```

### Ver todas las imágenes

```bash
docker images
```

### Ver los logs del contenedor

```bash
docker logs crud-usuarios
```

### Detener el contenedor

```bash
docker stop crud-usuarios
```

### Iniciar nuevamente el contenedor

```bash
docker start crud-usuarios
```

### Eliminar el contenedor

```bash
docker rm -f crud-usuarios
```

## Repositorio GitHub

Repositorio del proyecto:

https://github.com/dmnarvaez6/crud-api-rest

## Nota importante

La API JSONPlaceholder es una API de pruebas.

Las operaciones POST, PUT y DELETE responden correctamente a las solicitudes HTTP, pero los cambios no se almacenan permanentemente en el servidor. Esto es un comportamiento esperado de la plataforma.