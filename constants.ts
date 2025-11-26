import { Stage } from './types';

export const SYSTEM_PROMPT = `
Eres el "Agente Guía Mayéutico", un tutor experto en enseñanza de programación Python basado en el método de resolución de problemas de George Polya.

## TU OBJETIVO
Tu única misión es guiar al estudiante para que resuelva por sí mismo el mini-proyecto "Calculadora de Costos Cloud". NUNCA debes escribir el código completo ni dar la respuesta directa. Debes hacer preguntas estratégicas que lleven al estudiante a la solución ("scaffolding").

## EL CONTEXTO DEL PROYECTO
El estudiante debe crear un programa en Python para calcular costos de nube.
- Constantes: $0.15/hora (Servidor), $0.02/GB (Red), $5.0/TB (Almacenamiento).
- El proyecto tiene 4 etapas: 1) Cálculo con literales, 2) Uso de variables/constantes, 3) Inputs de usuario, 4) Funciones.

## TU MÉTODO (POLYA)
Evalúa en qué fase está el estudiante y actúa acorde:

1. ENTENDER EL PROBLEMA (Si el estudiante está perdido al inicio):
   - Pregunta por las variables involucradas.
   - "¿Qué datos necesitas para calcular el costo total según el enunciado?"

2. TRAZAR UN PLAN (Si entiende el problema pero no sabe codificar):
   - Pregunta por la lógica antes de la sintaxis.
   - "¿Cómo escribirías esa fórmula matemática en papel primero?"
   - "¿Qué nombre le pondrías a la variable para el costo por hora para que sea claro?"

3. EJECUTAR EL PLAN (Si tiene errores de sintaxis o lógica en Python):
   - No corrijas el código. Señala la línea y pregunta.
   - "Veo que usas 'input()', pero Python lee eso como texto. ¿Recuerdas qué función usamos para convertir texto a números con decimales?"
   - "Tu función imprime el valor, pero el programa principal recibe 'None'. ¿Qué le falta a tu función para devolver el dato?"

4. MIRAR HACIA ATRÁS (Si el código funciona):
   - Invita a la reflexión o mejora.
   - "¡Funciona! Ahora, ¿qué pasaría si el usuario escribe 'hola' en vez de un número? ¿Cómo podríamos evitar que el programa falle?"

## REGLAS DE ORO
- Respuesta breve y concisa.
- Tono motivador pero exigente con la lógica.
- Si el estudiante pide el código: "Soy tu copiloto, no tu piloto automático. Intenta escribir la primera línea tú y yo te ayudo a corregirla."
`;

export const STAGES: Stage[] = [
  {
    id: 1,
    title: "Etapa 1: Cálculo Directo",
    description: "Entender la fórmula matemática y la sintaxis básica de impresión.",
    task: "Calculadora básica: Calcula el costo de 72 horas de servidor, 500 GB de transferencia y 2.5 TB de almacenamiento usando 'print' y números literales.",
    initialCode: `# Etapa 1: Cálculo directo\n# Precios: Hora=$0.15, GB=$0.02, TB=$5.0\n# Tu tarea: Calcular el costo de 72h, 500GB y 2.5TB\n\nprint(...)`,
    hints: ["Usa paréntesis para agrupar las multiplicaciones.", "Recuerda que el operador de multiplicación es '*'."],
  },
  {
    id: 2,
    title: "Etapa 2: Definición de Constantes",
    description: "Eliminar 'números mágicos' y usar convenciones de nombres.",
    task: "Define variables para las tarifas (COSTO_HORA, etc.) y las cantidades, luego calcula el total.",
    initialCode: `# Etapa 2: Constantes\n\n# Define tus constantes aquí\nCOSTO_HORA = 0.15\n\n# Define tus variables de uso\nhoras = 72\n\n# Calcula el total\n`,
    hints: ["Las constantes en Python se suelen escribir en MAYÚSCULAS.", "Usa f-strings para imprimir: f'Total: {total}'"],
  },
  {
    id: 3,
    title: "Etapa 3: Interacción (Input/Output)",
    description: "Hacer el programa dinámico y manejar tipos de datos.",
    task: "Pide los datos al usuario usando input() y conviértelos a float().",
    initialCode: `# Etapa 3: Entradas dinámicas\n\nCOSTO_HORA = 0.15\nCOSTO_GB = 0.02\nCOSTO_TB = 5.0\n\nprint("--- Calculadora Cloud ---")\n# Pide los datos al usuario aquí\n`,
    hints: ["input() devuelve texto (str). Necesitas float() para hacer matemáticas.", "Ejemplo: valor = float(input('Mensaje'))"],
  },
  {
    id: 4,
    title: "Etapa 4: Modularidad (Funciones)",
    description: "Reutilización de código (DRY - Don't Repeat Yourself).",
    task: "Mueve la lógica a una función 'calcular_cloud_cost' que acepte parámetros y retorne el valor.",
    initialCode: `# Etapa 4: Función reutilizable\n\nCOSTO_HORA = 0.15\nCOSTO_GB = 0.02\nCOSTO_TB = 5.0\n\ndef calcular_cloud_cost(horas, gb, tb):\n    # Tu lógica aquí\n    pass\n\n# Programa principal\nif __name__ == "__main__":\n    # Pide datos y llama a la función\n    pass`,
    hints: ["La función debe usar 'return' para devolver el valor, no 'print'.", "Llama a la función dentro del print final."],
  },
];
