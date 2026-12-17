<script lang="ts">
  import type { PageProps } from './$types';

  let { data, form }: PageProps = $props();

  const plataformas = ['PC', 'PlayStation', 'Xbox', 'Nintendo Switch', 'Otra'];
  const estados = ['Pendiente', 'Jugando', 'Concluido', 'Abandonado'];
</script>

<svelte:head>
  <title>Mis juegos | GameTrack</title>
</svelte:head>

<section class="biblioteca">
  <div class="encabezado">
    <p class="subtitulo">✦ TU COLECCIÓN PERSONAL</p>
    <h1>MIS <span>JUEGOS.</span></h1>
    <p>Organizá tus aventuras y seguí tu progreso con PostgreSQL.</p>
  </div>

  {#if form?.mensaje}
    <div class="mensaje" class:exito={form.ok} class:error={!form.ok} role="status">
      {form.mensaje}
    </div>
  {/if}

  {#if !data.disponible}
    <section class="formulario">
      <h2>🔒 Demostración local deshabilitada</h2>
      <p>Para probar el CRUD del Sprint 2, configurá <code>GAMETRACK_DEMO_PASSWORD</code> y <code>GAMETRACK_DEMO_SESSION_SECRET</code> en tu archivo privado <code>.env</code> y ejecutá <code>npm.cmd run dev</code>.</p>
      <p>Por seguridad, esta biblioteca no acepta operaciones sin autenticación y se bloquea automáticamente fuera de desarrollo.</p>
    </section>
  {:else if !data.acceso}
    <section class="formulario">
      <h2>🔒 ACCESO DE DEMOSTRACIÓN</h2>
      <p>Esta biblioteca utiliza una clave local temporal. La autenticación de usuarios llegará en el Sprint 3.</p>
      <form method="POST" action="?/entrar">
        <div class="campo">
          <label for="clave-demo">Clave local de demostración</label>
          <input id="clave-demo" name="clave" type="password" minlength="12" required autocomplete="off" />
        </div>
        <button type="submit">ENTRAR A MI BIBLIOTECA</button>
      </form>
    </section>
  {:else}
    <div class="titulo-lista">
      <p class="subtitulo">● POSTGRESQL · DEMOSTRACIÓN LOCAL</p>
      <form method="POST" action="?/salir">
        <button type="submit">CERRAR DEMOSTRACIÓN</button>
      </form>
    </div>

    <section class="formulario">
      <h2>🎮 AGREGAR VIDEOJUEGO</h2>
      <p>Los videojuegos se guardan en la base de datos de Supabase.</p>
      <form method="POST" action="?/agregar">
        <div class="campos">
          <div class="campo">
            <label for="nombre">Nombre del videojuego</label>
            <input id="nombre" name="nombre" type="text" maxlength="100" required placeholder="Ej: Terraria" />
          </div>
          <div class="campo">
            <label for="plataforma">Plataforma</label>
            <select id="plataforma" name="plataforma" required>
              <option value="">Seleccionar plataforma</option>
              {#each plataformas as plataforma}
                <option value={plataforma}>{plataforma}</option>
              {/each}
            </select>
          </div>
          <div class="campo">
            <label for="estado">Estado</label>
            <select id="estado" name="estado">
              {#each estados as estado}
                <option value={estado}>{estado}</option>
              {/each}
            </select>
          </div>
          <div class="campo">
            <label for="progreso">Progreso (0 a 100%)</label>
            <input id="progreso" name="progreso" type="number" min="0" max="100" value="0" required />
          </div>
          <div class="campo">
            <label for="calificacion">Calificación (opcional)</label>
            <select id="calificacion" name="calificacion">
              <option value="">Sin calificación</option>
              {#each [1, 2, 3, 4, 5] as numero}
                <option value={numero}>{numero} ★</option>
              {/each}
            </select>
          </div>
          <div class="campo">
            <label for="notas">Notas (opcional)</label>
            <input id="notas" name="notas" type="text" maxlength="2000" placeholder="Tu opinión sobre el juego" />
          </div>
        </div>
        <button type="submit">+ AGREGAR JUEGO</button>
      </form>
    </section>

    <section class="lista">
      <div class="titulo-lista">
        <h2>MI BIBLIOTECA</h2>
        <span>{data.juegos.length} videojuegos</span>
      </div>

      {#if data.errorConexion}
        <div class="mensaje error" role="alert">{data.errorConexion}</div>
      {:else if data.juegos.length === 0}
        <p>No hay videojuegos guardados todavía. ¡Agregá el primero!</p>
      {/if}

      <div class="juegos-grid">
        {#each data.juegos as juego (juego.id)}
          <article class="tarjeta">
            <div class="portada">
              <span class="simbolo">✦</span>
              <span class="portada-texto">GAMETRACK</span>
            </div>
            <div class="informacion">
              <span class="plataforma">{juego.plataforma}</span>
              <h3>{juego.nombre}</h3>
              <span class="estado">{juego.estado}</span>
              {#if juego.calificacion}
                <p>⭐ {juego.calificacion}/5</p>
              {/if}
              {#if juego.notas}
                <p>{juego.notas}</p>
              {/if}
              <div class="progreso">
                <span>PROGRESO</span>
                <strong>{juego.progreso}%</strong>
              </div>
              <div class="barra">
                <div class="relleno" style:width={`${juego.progreso}%`}></div>
              </div>

              <details>
                <summary>✏️ Editar videojuego</summary>
                <form method="POST" action="?/editar">
                  <input type="hidden" name="id" value={juego.id} />
                  <div class="campo">
                    <label for={`nombre-${juego.id}`}>Nombre</label>
                    <input id={`nombre-${juego.id}`} name="nombre" value={juego.nombre} maxlength="100" required />
                  </div>
                  <div class="campo">
                    <label for={`plataforma-${juego.id}`}>Plataforma</label>
                    <select id={`plataforma-${juego.id}`} name="plataforma">
                      {#each plataformas as plataforma}
                        <option value={plataforma} selected={juego.plataforma === plataforma}>{plataforma}</option>
                      {/each}
                    </select>
                  </div>
                  <div class="campo">
                    <label for={`estado-${juego.id}`}>Estado</label>
                    <select id={`estado-${juego.id}`} name="estado">
                      {#each estados as estado}
                        <option value={estado} selected={juego.estado === estado}>{estado}</option>
                      {/each}
                    </select>
                  </div>
                  <div class="campo">
                    <label for={`progreso-${juego.id}`}>Progreso</label>
                    <input id={`progreso-${juego.id}`} name="progreso" type="number" min="0" max="100" value={juego.progreso} required />
                  </div>
                  <div class="campo">
                    <label for={`calificacion-${juego.id}`}>Calificación</label>
                    <select id={`calificacion-${juego.id}`} name="calificacion">
                      <option value="" selected={juego.calificacion == null}>Sin calificación</option>
                      {#each [1, 2, 3, 4, 5] as numero}
                        <option value={numero} selected={juego.calificacion === numero}>{numero} ★</option>
                      {/each}
                    </select>
                  </div>
                  <div class="campo">
                    <label for={`notas-${juego.id}`}>Notas</label>
                    <input id={`notas-${juego.id}`} name="notas" value={juego.notas ?? ''} maxlength="2000" />
                  </div>
                  <button type="submit">GUARDAR CAMBIOS</button>
                </form>
              </details>
              <form method="POST" action="?/eliminar" onsubmit={(evento) => { if (!confirm('¿Eliminar este videojuego?')) evento.preventDefault(); }}>
                <input type="hidden" name="id" value={juego.id} />
                <button type="submit" class="eliminar">ELIMINAR</button>
              </form>
            </div>
          </article>
        {/each}
      </div>
    </section>
  {/if}

  <p class="aviso">
    Sprint 2: CRUD con PostgreSQL. Acceso temporal de demostración solo en desarrollo;
    la autenticación por usuario se implementará en el Sprint 3.
  </p>
</section>

<style>
  .biblioteca {
    max-width: 1250px;
    margin: auto;
    padding: 65px 6%;
  }

  .subtitulo {
    color: #63dcc9;
    font-size: 13px;
    font-weight: 900;
    letter-spacing: 2px;
  }

  h1 {
    font-size: clamp(42px, 6vw, 75px);
    letter-spacing: -2px;
    margin: 15px 0;
  }

  h1 span {
    color: #ff784f;
  }

  .encabezado > p:last-child {
    color: #aab3c4;
    font-size: 17px;
  }

  .formulario {
    background: #1c2230;
    border: 1px solid #363d50;
    border-radius: 16px;
    padding: 30px;
    margin: 45px 0;
  }

  h2 {
    font-size: 22px;
    margin-top: 0;
  }

  .formulario > p {
    color: #aab3c4;
  }

  .campos {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    margin-top: 25px;
  }

  .campo label {
    display: block;
    font-size: 14px;
    font-weight: bold;
    margin-bottom: 10px;
  }

  input,
  select {
    width: 100%;
    padding: 15px;
    border-radius: 9px;
    border: 1px solid #485164;
    background: #111722;
    color: white;
    font: inherit;
  }

  button {
    margin-top: 25px;
    padding: 16px 25px;
    border: none;
    border-radius: 9px;
    background: #ff784f;
    color: #10131c;
    font-weight: 900;
    cursor: pointer;
  }

  button:hover {
    background: #ffa17e;
  }

  .mensaje {
    margin-top: 20px;
    padding: 15px;
    border-radius: 8px;
    font-weight: bold;
  }

  .exito {
    background: #173b36;
    color: #63dcc9;
  }

  .error {
    background: #48242b;
    color: #ff9b9b;
  }

  .titulo-lista {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    margin-bottom: 25px;
  }

  .titulo-lista span {
    color: #63dcc9;
    font-weight: bold;
  }

  .juegos-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 25px;
  }

  .tarjeta {
    background: #1c2230;
    border: 1px solid #363d50;
    border-radius: 14px;
    overflow: hidden;
  }

  .portada {
    height: 160px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 15px;
    background: linear-gradient(135deg, #534c9b, #a84c76);
  }

  .tarjeta:nth-child(3n + 2) .portada {
    background: linear-gradient(135deg, #236b68, #3864a8);
  }

  .tarjeta:nth-child(3n + 3) .portada {
    background: linear-gradient(135deg, #c66248, #873f72);
  }

  .simbolo {
    font-size: 70px;
    color: white;
  }

  .portada-texto {
    font-size: 11px;
    font-weight: 900;
    letter-spacing: 3px;
  }

  .informacion {
    padding: 25px;
  }

  .plataforma {
    color: #aab3c4;
    font-size: 12px;
  }

  h3 {
    font-size: 23px;
    margin: 14px 0;
  }

  .estado {
    display: inline-block;
    background: #343c50;
    color: #63dcc9;
    padding: 7px 12px;
    border-radius: 20px;
    font-size: 12px;
  }

  .progreso {
    display: flex;
    justify-content: space-between;
    margin-top: 25px;
    font-size: 12px;
    color: #aab3c4;
  }

  .progreso strong {
    color: white;
  }

  .barra {
    height: 8px;
    margin-top: 10px;
    background: #363d50;
    border-radius: 10px;
    overflow: hidden;
  }

  .relleno {
    height: 100%;
    background: linear-gradient(90deg, #63dcc9, #ff784f);
  }

  .aviso {
    margin-top: 40px;
    color: #aab3c4;
    text-align: center;
    font-size: 13px;
  }

  @media (max-width: 850px) {
    .juegos-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 600px) {
    .campos,
    .juegos-grid {
      grid-template-columns: 1fr;
    }

    .titulo-lista {
      align-items: flex-start;
      flex-direction: column;
    }
  }

  .informacion details { margin-top: 24px; border-top: 1px solid #363d50; padding-top: 16px; }
  .informacion summary { cursor: pointer; color: #63dcc9; font-weight: bold; }
  .informacion .campo { margin-top: 16px; }
  .eliminar { background: #48242b; color: #ff9b9b; }
  .eliminar:hover { background: #63343a; }
  .titulo-lista button { margin-top: 0; background: #343c50; color: white; }
  .formulario code { color: #63dcc9; }
</style>
