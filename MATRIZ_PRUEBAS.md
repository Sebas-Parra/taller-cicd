# Matriz de Casos de Prueba - PersonaService

## Tabla Resumen de los 10 Casos Principales (C01-C10)

| ID | Método | Escenario | Mock Configurado | Resultado Esperado | Aserciones Principales |
|---|---|---|---|---|---|
| **C01** | `create()` | Crear persona válida | `repo.create()` retorna persona, `repo.save()` guarda exitosamente | Persona creada y guardada | `expect(repo.create)`, `expect(repo.save)`, `expect(resultado).toEqual(persona)` |
| **C02** | `create()` | Identificación duplicada (error 23505) | `repo.save()` rechaza con QueryFailedError código 23505 | Lanza ConflictException (409) | `expect(accion).rejects.toThrow(ConflictException)` |
| **C03** | `findAll()` | Listar personas existentes | `repo.find()` retorna array con personas | Array con personas ordenadas (apellidos, nombres ASC) | `expect(repo.find).toHaveBeenCalledWith({order: ...})`, `expect(resultado).toEqual(array)` |
| **C04** | `findAll()` | No hay personas en BD | `repo.find()` retorna array vacío | Array vacío | `expect(resultado).toEqual([])`, `expect(repo.find).toHaveBeenCalledTimes(1)` |
| **C05** | `findOne()` | Persona existe (UUID válido) | `repo.findOneBy()` retorna persona existente | Retorna objeto Persona completo | `expect(repo.findOneBy).toHaveBeenCalledWith({id_persona: ID})`, `expect(resultado).toEqual(persona)` |
| **C06** | `findOne()` | Persona NO existe (UUID inválido) | `repo.findOneBy()` retorna null | Lanza NotFoundException | `expect(accion).rejects.toThrow(NotFoundException)`, `expect(repo.findOneBy).toHaveBeenCalledWith({id_persona: ID})` |
| **C07** | `update()` | Actualizar teléfono de persona existente | `repo.update()` afecta 1 fila, `repo.findOneBy()` retorna persona actualizada | Retorna persona con teléfono actualizado | `expect(repo.update).toHaveBeenCalledWith({id_persona: ID}, {telefono: ...})`, `expect(resultado.telefono).toBe('0987654321')` |
| **C08** | `update()` | Actualizar persona inexistente | `repo.update()` retorna {affected: 0} | Lanza NotFoundException | `expect(accion).rejects.toThrow(NotFoundException)` |
| **C09** | `remove()` | Eliminar persona existente | `repo.delete()` retorna {affected: 1} | Elimina sin error | `expect(repo.delete).toHaveBeenCalledWith({id_persona: ID})` |
| **C10** | `remove()` | Eliminar persona inexistente | `repo.delete()` retorna {affected: 0} | Lanza NotFoundException | `expect(accion).rejects.toThrow(NotFoundException)`, `expect(repo.delete).toHaveBeenCalledWith({id_persona: ID})` |

---

## Patrón AAA (Arrange-Act-Assert)

Todas las pruebas siguen la estructura:

```typescript
it('C01: crea y guarda una persona', async () => {
  // ARRANGE - Configurar mocks
  repo.create.mockReturnValue(personaEjemplo);
  repo.save.mockResolvedValue(personaEjemplo);

  // ACT - Ejecutar método
  const resultado = await service.create(dtoEjemplo);

  // ASSERT - Verificar comportamiento
  expect(repo.create).toHaveBeenCalledWith(dtoEjemplo);
  expect(repo.save).toHaveBeenCalledWith(personaEjemplo);
  expect(resultado).toEqual(personaEjemplo);
});
```

---

## Estrategia de Mocking

**Repositorio Mockeado:**
```typescript
let repo = {
  create: vi.fn(),      // Simula creación en memoria
  save: vi.fn(),        // Simula guardado en BD
  find: vi.fn(),        // Simula búsqueda de múltiples
  findOneBy: vi.fn(),   // Simula búsqueda por ID
  update: vi.fn(),      // Simula actualización
  delete: vi.fn(),      // Simula eliminación
};
```

**Beneficios del Aislamiento:**
- ✅ Las pruebas no dependen de BD real
- ✅ Ejecución rápida (~50ms por prueba)
- ✅ Resultados determinísticos
- ✅ Pueden simular errores de BD (códigos PostgreSQL)

---

## Cobertura de Métodos

| Método | Pruebas | Cobertura |
|--------|---------|-----------|
| `create()` | C01, C02 | 100% |
| `findAll()` | C03, C04 | 100% |
| `findOne()` | C05, C06 | 100% |
| `update()` | C07, C08 | 100% |
| `remove()` | C09, C10 | 100% |
| **Total** | **10** | **100%** |

