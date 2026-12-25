# Privacidad y normativa uruguaya

Relevamiento de diciembre de 2026. **No es asesoramiento jurídico**: antes de cargar datos reales tiene que revisarlo la asesoría de la institución o la URCDP.

## Qué aplica

| Norma | Consecuencia para AulaLab |
|---|---|
| [Ley 18.331](https://www.impo.com.uy/bases/leyes/18331-2008), art. 7 y 9 | Datos adecuados y no excesivos; consentimiento previo, expreso e informado |
| Art. 10 y 12; Ley 19.670, art. 39; Decreto 64/020 | Seguridad y responsabilidad proactiva |
| Art. 13 | Informar finalidad, destinatarios, responsable y derechos |
| Art. 14 y 15 | Acceso, rectificación y supresión |
| Art. 18 | Datos sensibles: no se piden y no deben cargarse |
| Art. 23 | Transferencia internacional |
| Art. 28 y 29 | Inscripción de la base ante la URCDP |
| [Código de la Niñez y la Adolescencia](https://www.impo.com.uy/bases/codigo-ninez-adolescencia/17823-2004), art. 11 | Derecho a la privacidad e imagen |

**Menores.** La Ley 18.331 no contiene un régimen específico para datos de menores ni fija una edad de consentimiento propio. El criterio prudente que adopta AulaLab es exigir autorización previa de madre, padre o tutor.

**Dónde se guardan.** Las resoluciones 23/021 y 63/023 de la URCDP identifican países con protección adecuada. Una región de la Unión Europea simplifica el cumplimiento. Hay que confirmar la lista vigente y las condiciones del contrato con el proveedor.

## Qué ya hace la plataforma

- Pide solo nombre visible, correo y centro (opcional).
- Sin publicidad, rastreadores ni mensajería privada.
- Aulas aisladas, archivos privados y enlaces temporales.
- Descarga de datos y eliminación de cuenta por la propia persona.
- La administración no lee cuadernos ni entregas; ve solo mensajes reportados.
- Registro de estudiantes cerrado por defecto.

- Código de visita: una clase puede usarse sin que nadie se registre. Es la opción que menos datos trata (art. 7) y evita reunir autorizaciones, porque no se crean cuentas. No elimina todas las obligaciones: siguen existiendo las cuentas docentes y los registros técnicos de los proveedores.
- Insignias privadas por defecto, sin puntos ni ranking.

## Lista previa al registro real

- [ ] Confirmar con la URCDP quién es responsable. **Esquema propuesto:** quien opera la plataforma responde por ella; cada docente decide si la usa, avisa a su dirección y reúne las autorizaciones de su grupo. Hay que consultar si el centro o la ANEP también son responsables.
- [ ] Hacer revisar las [condiciones de uso](CONDICIONES-DE-USO.md) y el modelo de autorización por alguien con formación jurídica.
- [ ] Inscribir la base de datos ante la URCDP.
- [ ] Revisar la [política de privacidad](POLITICA-DE-PRIVACIDAD.md) y completar los datos de contacto.
- [ ] Evaluar si corresponde designar delegado de protección de datos.
- [ ] Aceptar el acuerdo de tratamiento de datos de Supabase.
- [ ] Explicar a cada docente cómo reunir y guardar las autorizaciones (`/autorizacion`).
- [ ] Definir plazo de conservación y quién elimina las aulas al cierre.
- [ ] Definir qué se hace ante un incidente y quién avisa.

## Límite conocido

La casilla de autorización en el registro es una **declaración**: la plataforma no verifica quién la marca. La autorización firmada la conserva cada docente. El compromiso docente también es una declaración: queda la fecha en `courses.commitment_at`.
