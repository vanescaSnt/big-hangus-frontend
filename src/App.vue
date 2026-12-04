<template>
  <header class="cabecalho">
    <img src="/logo.png" alt="Big Hangus Hamburgueria" class="cabecalho_logo" />
    <p class="cabecalho_titulo">Controle de estoque</p>
  </header>

  <main class="conteudo">
    <nav v-if="$route.meta.abas" class="abas">
      <RouterLink to="/ingredientes" class="abas_item">Ingredientes</RouterLink>
      <RouterLink to="/produtos" class="abas_item">Produtos</RouterLink>
    </nav>

    <RouterView />
  </main>
</template>

<style scoped>
.cabecalho {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px 24px;
  background: var(--cor-primaria);
  border-bottom: 5px solid var(--cor-destaque);
}

.cabecalho_logo {
  height: 56px;
  border-radius: var(--raio);
}

.cabecalho_titulo {
  color: #fff;
  font-size: 18px;
  font-weight: 700;
}

.conteudo {
  max-width: 1000px;
  margin: 0 auto;
  padding: 28px 20px 48px;
}

.abas {
  display: flex;
  gap: 6px;
  margin-bottom: 20px;
  border-bottom: 2px solid var(--cor-borda);
}

.abas_item {
  padding: 10px 20px;
  margin-bottom: -2px;
  border-bottom: 4px solid transparent;
  color: var(--cor-texto-suave);
  font-weight: 700;
  text-decoration: none;
}

.abas_item:hover {
  color: var(--cor-primaria);
}

/* classe adicionada automaticamente pelo RouterLink na aba da página atual */
.abas_item.router-link-active {
  color: var(--cor-primaria);
  border-bottom-color: var(--cor-destaque);
}
</style>