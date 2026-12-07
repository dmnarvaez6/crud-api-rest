# CRUD de usuarios con API REST

Aplicación web desarrollada con HTML, CSS y JavaScript que consume
el recurso `/users` de JSONPlaceholder.

## Funcionalidades

- Consultar todos los usuarios mediante GET.
- Buscar un usuario mediante GET.
- Crear usuarios mediante POST.
- Actualizar usuarios mediante PUT.
- Eliminar usuarios mediante DELETE.
- Validar el formulario.
- Mostrar mensajes de éxito y error.
- Actualizar dinámicamente el DOM.
- Ejecutar el proyecto mediante Docker y Nginx.

## API utilizada

https://jsonplaceholder.typicode.com/users

## Ejecución local

Abrir `index.html` mediante Live Server.

## Ejecución con Docker

Construir la imagen:

```bash
docker build -t crud-api-rest:1.0 .