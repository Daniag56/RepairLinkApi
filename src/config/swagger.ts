
import swaggerJsdoc from 'swagger-jsdoc';
import { env } from './env.js';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'RepairLink API',
      version: '1.0.0',
      description:
        'API REST de RepairLink con autenticación JWT, validación Zod, rate limiting y pruebas automatizadas.',
      contact: {
        name: 'RepairLink Support',
      },
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}`,
        description: 'Servidor de desarrollo',
      },
    ],
   
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer', description: 'ID del usuario' },
            email: { type: 'string', format: 'email', description: 'Email del usuario' },
            name: { type: 'string', description: 'Nombre del usuario' },
            role: { type: 'string', enum: ['CLIENTE', 'TALLER'], description: 'Rol del usuario' },
            createdAt: { type: 'string', format: 'date-time', description: 'Fecha de creación' },
          },
        },
        RegisterInput: {
          type: 'object',
          required: ['email', 'name', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            name: { type: 'string', minLength: 2 },
            password: { type: 'string', minLength: 8 },
            role: { type: 'string', enum: ['CLIENTE', 'TALLER'], default: 'CLIENTE' },
          },
        },
        LoginInput: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 8 },
          },
        },
AuthResponse: {
  type: 'object',
  required: ['user', 'token'],
  properties: {
    user: {
      $ref: '#/components/schemas/User',
    },
    token: {
      type: 'string',
      description: 'Token JWT válido durante 7 días. Debe enviarse en la cabecera Authorization como Bearer <token>.',
      example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    },
  },
  example: {
    user: {
      id: 1,
      email: 'usuario@example.com',
      name: 'Usuario',
      createdAt: '2026-11-20T10:00:00.000Z',
    },
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  },
},
        UpdateProfileInput: {
          type: 'object',
          properties: {
            email: { type: 'string', format: 'email' },
            name: { type: 'string', minLength: 2 },
          },
        },
        ChangePasswordInput: {
          type: 'object',
          required: ['currentPassword', 'newPassword'],
          properties: {
            currentPassword: { type: 'string', minLength: 8 },
            newPassword: { type: 'string', minLength: 8 },
          },
        },
        Error: {
          type: 'object',
          properties: {
            message: { type: 'string' },
          },
        },
        Task: {
          type: 'object',
          properties: {
            id: { type: 'integer', description: 'ID de la tarea' },
            title: { type: 'string', description: 'Título de la tarea' },
            description: {
              type: 'string',
              nullable: true,
              description: 'Descripción de la tarea',
            },
            done: {
              type: 'boolean',
              description: 'Indica si la tarea está completada',
              default: false,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de creación',
            },
            userId: {
              type: 'integer',
              nullable: true,
              description: 'ID del usuario asociado',
            },
          },
        },
        CreateTaskInput: {
          type: 'object',
          required: ['title'],
          properties: {
            title: { type: 'string', minLength: 3 },
            description: { type: 'string', maxLength: 500 },
          },
        },
        UpdateTaskInput: {
          type: 'object',
          properties: {
            title: { type: 'string', minLength: 3 },
            description: {
              type: 'string',
              maxLength: 500,
              nullable: true,
            },
            done: {
              type: 'boolean',
              description: 'Indica si la tarea está completada',
            },
          },
        },

        Media: {
          type: 'object',
          properties: {
            id: { type: 'integer', description: 'ID del archivo multimedia' },
            userId: { type: 'integer', description: 'ID del usuario propietario' },
            publicId: { type: 'string', description: 'Identificador en Cloudinary' },
            secureUrl: { type: 'string', format: 'uri', description: 'URL segura del archivo' },
            format: { type: 'string', description: 'Formato del archivo' },
            resourceType: { type: 'string', description: 'Tipo de recurso' },
            bytes: { type: 'integer', description: 'Tamaño en bytes' },
            width: { type: 'integer', nullable: true },
            height: { type: 'integer', nullable: true },
            originalName: { type: 'string', nullable: true },
            folder: { type: 'string', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },

                Taller: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            cif: { type: 'string' },
            nombreTaller: { type: 'string' },
            tipoTaller: { type: 'string' },
            direccionTaller: { type: 'string' },
            puntosTaller: { type: 'number', default: 0 },
            horarioTaller: { type: 'string' },
            userId: { type: 'integer' },
          },
        },
        CreateTallerInput: {
          type: 'object',
          required: ['cif', 'nombreTaller', 'tipoTaller', 'direccionTaller', 'horarioTaller'],
          properties: {
            cif: { type: 'string' },
            nombreTaller: { type: 'string' },
            tipoTaller: { type: 'string' },
            direccionTaller: { type: 'string' },
            puntosTaller: { type: 'number', minimum: 0 },
            horarioTaller: { type: 'string' },
          },
        },
        UpdateTallerInput: {
          type: 'object',
          properties: {
            cif: { type: 'string' },
            nombreTaller: { type: 'string' },
            tipoTaller: { type: 'string' },
            direccionTaller: { type: 'string' },
            puntosTaller: { type: 'number', minimum: 0 },
            horarioTaller: { type: 'string' },
          },
        },
        Coche: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            matricula: { type: 'string' },
            modelo: { type: 'string' },
            marca: { type: 'string' },
            numeroBastidor: { type: 'string' },
            userId: { type: 'integer' },
          },
        },
        CreateCocheInput: {
          type: 'object',
          required: ['matricula', 'modelo', 'marca', 'numeroBastidor'],
          properties: {
            matricula: { type: 'string' },
            modelo: { type: 'string' },
            marca: { type: 'string' },
            numeroBastidor: { type: 'string' },
          },
        },
        UpdateCocheInput: {
          type: 'object',
          properties: {
            matricula: { type: 'string' },
            modelo: { type: 'string' },
            marca: { type: 'string' },
            numeroBastidor: { type: 'string' },
          },
        },

      },
    },
    tags: [
      {
        name: 'Auth',
        description: 'Endpoints de autenticación',
      },
      {
        name: 'Users',
        description: 'Gestión de usuarios',
      },
      {
        name: 'Tasks',
        description: 'Gestión de tareas',
      },
            {
        name: 'Media',
        description: 'Gestión de archivos multimedia',
      },
            {
        name: 'Talleres',
        description: 'Gestión de perfiles de talleres',
      },
      {
        name: 'Coches',
        description: 'Gestión de coches de los clientes',
      },
    ],
  },
  apis:
      env.NODE_ENV === 'production'
        ? ['./dist/modules/*/*.routes.js']
        : ['./src/modules/*/*.routes.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
