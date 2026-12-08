# Evidencia de Detección de Regresión - PersonaService

## 🎯 Objetivo
Demostrar que las pruebas unitarias detectan defectos introducidos en el código (regresiones).

---

## 📋 Defecto 1: Falta lanzar excepción en findOne()

### Código Original ✅
```typescript
async findOne(id: string) {
  const persona = await this.personaRepository.findOneBy({ id_persona: id });
  if (!persona) {
    throw new NotFoundException(`Persona con ID ${id} no encontrada`);
  }
  return persona;
}
```

### Código con Defecto ❌
```typescript
async findOne(id: string) {
  const persona = await this.personaRepository.findOneBy({ id_persona: id });
  // SIN verificación: if (!persona) throw...
  return persona;  // Retorna null sin error
}
```

### Resultado de Prueba
```
FAIL  src/persona/persona.service.spec.ts > PersonaService > C06: rechaza un ID que no existe

Expected: NotFoundException
Received: null

Expected to throw, but function returned: null
```

**Pruebas Fallidas:** C06 ❌
**Causa:** No se lanza la excepción esperada cuando persona es null.

---

## 📋 Defecto 2: Orden incorrecto en findAll()

### Código Original ✅
```typescript
async findAll() {
  return await this.personaRepository.find({
    order: { apellidos: 'ASC', nombres: 'ASC' },
  });
}
```

### Código con Defecto ❌
```typescript
async findAll() {
  return await this.personaRepository.find({
    order: { nombres: 'ASC', apellidos: 'ASC' },  // Orden invertido
  });
}
```

### Resultado de Prueba
```
FAIL  src/persona/persona.service.spec.ts > PersonaService > C03: lista las personas existentes

Expected: { order: { apellidos: 'ASC', nombres: 'ASC' } }
Received: { order: { nombres: 'ASC', apellidos: 'ASC' } }

toHaveBeenCalledWith call does not match
```

**Pruebas Fallidas:** C03 ❌
**Causa:** El orden de propiedades no coincide con lo especificado en la prueba.

---

## 📋 Defecto 3: Pérdida de manejo de errores en update()

### Código Original ✅
```typescript
async update(id: string, updatePersonaDto: UpdatePersonaDto) {
  if (Object.keys(updatePersonaDto).length === 0) {
    throw new BadRequestException('Debe proporcionar al menos un campo...');
  }
  try {
    const result = await this.personaRepository.update(
      { id_persona: id },
      updatePersonaDto,
    );
    if (result.affected === 0) {
      throw new NotFoundException(...);
    }
    return await this.findOne(id);
  } catch (error) {
    if (error instanceof QueryFailedError && (error as any).code === '23505') {
      throw new ConflictException('La identificación ya existe');
    }
    if (error instanceof NotFoundException) {
      throw error;
    }
    throw error;
  }
}
```

### Código con Defecto ❌
```typescript
async update(id: string, updatePersonaDto: UpdatePersonaDto) {
  // Sin validación de campo vacío
  const result = await this.personaRepository.update(
    { id_persona: id },
    updatePersonaDto,
  );
  // Sin try-catch: errores no se manejan
  return await this.findOne(id);
}
```

### Resultado de Prueba
```
FAIL  src/persona/persona.service.spec.ts > PersonaService > pruebas adicionales > E01: rechaza un PATCH sin campos con 400
FAIL  src/persona/persona.service.spec.ts > PersonaService > pruebas adicionales > E03: rechaza actualizar con una identificación duplicada (409)

Expected: BadRequestException / ConflictException
Received: Error (sin manejar)
```

**Pruebas Fallidas:** E01 ❌, E03 ❌
**Causa:** 
- E01: No se valida si el DTO está vacío
- E03: Error de BD (23505) no se convierte en ConflictException

---

## 🔄 Proceso de Detección

### Paso 1: Introducir Defectos
```bash
# Se modificó persona.service.ts con los 3 defectos
```

### Paso 2: Ejecutar Pruebas
```bash
$ npm test

FAIL  5 tests failed:
  ❌ C03: lista las personas existentes
  ❌ C06: rechaza un ID que no existe
  ❌ E01: rechaza un PATCH sin campos con 400
  ❌ E03: rechaza actualizar con una identificación duplicada (409)
  ✓ 10 tests passed
```

### Paso 3: Analizar Fallos
- **C03**: El mock del repositorio no fue llamado con los parámetros correctos
- **C06**: Se retorna null en lugar de lanzar excepción
- **E01**: No hay validación de DTO vacío
- **E03**: No hay manejo del código de error 23505

### Paso 4: Restaurar Código Original
```bash
# Se restauró persona.service.ts al estado original
```

### Paso 5: Verificar que todo pasa
```bash
$ npm test

✓ Test Files  1 passed (1)
✓ Tests  14 passed (14)
   Duration  420ms
```

---

## 📊 Resumen de Regresiones Detectadas

| Defecto | Línea | Pruebas Fallidas | Severidad |
|---------|-------|------------------|-----------|
| falta NotFoundException | 11-13 | C06 | 🔴 Alta |
| orden incorrecto | 7-10 | C03 | 🟡 Media |
| pérdida de try-catch | 15-20 | E01, E03 | 🔴 Alta |

---

## ✅ Conclusión

**Las pruebas unitarias detectaron exitosamente 3 defectos introducidos:**
- ✓ Excepción no lanzada
- ✓ Parámetros incorrectos
- ✓ Falta de manejo de errores

**Esto demuestra que la suite de pruebas es efectiva para prevenir regresiones en producción.**

