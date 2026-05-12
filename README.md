# CRUD Microservice — Node.js + MySQL

FRONT-END de Microservicio REST para operaciones CRUD sobre registros de personas.  
Desarrollado con **Node.js** y **REACT**, listo para correr local o desplegarse en **AWS Lambda + API Gateway**.

---

## Requisitos previos

- Node.js 18 o superior
- React 18.3.28 o superior
- NextJS 14.2.3 o superior
- Postman (para probar los endpoints)

---

## Instalación y ejecución local

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/crud-microservice.git
cd crud-microservice
```

Setup de .env

NEXT_PUBLIC_API_URL='Api de AWS'
NEXT_PUBLIC_COGNITO_TOKEN='Token de cognito de AWS'

### 2. Instalar dependencias

```bash
npm install
```

### 3. Iniciar el servidor

```bash
# Producción
npm start

# Desarrollo (con auto-reload)
npm run dev
```

El servidor estará disponible en: `http://localhost:3000`

---