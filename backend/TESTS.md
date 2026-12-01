# Pruebas del Servicio PersonaService

## 📊 Total de Pruebas: **14**

### Pruebas Principales (C01-C10): 10 pruebas

#### CREATE (C01-C02)
- **C01**: Crea y guarda una persona ✅
- **C02**: Rechaza una identificación duplicada con 409 ✅

#### READ (C03-C06)
- **C03**: Lista las personas existentes ✅
- **C04**: Devuelve una lista vacía si no hay personas ✅
- **C05**: Devuelve la persona de un UUID existente ✅
- **C06**: Rechaza un ID que no existe ✅

#### UPDATE (C07-C08)
- **C07**: Actualiza el teléfono y devuelve la persona ✅
- **C08**: Rechaza actualizar una persona inexistente ✅

#### DELETE (C09-C10)
- **C09**: Elimina una persona existente ✅
- **C10**: Rechaza eliminar una persona inexistente ✅

### Pruebas Adicionales (E01-E04): 4 pruebas

- **E01**: Rechaza un PATCH sin campos con 400 ✅
- **E02**: Rechaza eliminar una persona con usuario asociado (409) ✅
- **E03**: Rechaza actualizar con una identificación duplicada (409) ✅
- **E04**: Propaga los errores que no conoce ✅

---

## 🚀 Cómo Ejecutar las Pruebas

### 1. Ejecutar todas las pruebas
```bash
cd backend
npm test
```

### 2. Ejecutar solo las pruebas de PersonaService
```bash
npm test -- persona.service
```

### 3. Ejecutar con vista detallada
```bash
npm test -- persona.service --reporter=verbose
```

### 4. Ejecutar con watch mode (detecta cambios automáticamente)
```bash
npm test -- --watch
```

### 5. Ver cobertura de pruebas
```bash
npm test -- --coverage
```

---

## ✅ Resultados Esperados

Todas las 14 pruebas deben pasar exitosamente:

```
✓ Test Files  1 passed (1)
✓ Tests  14 passed (14)
```

---

## 📝 Notas

- Las pruebas usan **Vitest** como framework de testing
- Utilizan **mocks** del repositorio de TypeORM para aislar la lógica
- Cubren casos exitosos, errores y validaciones
- Tiempo total de ejecución: ~400ms
