import { createRouter, createWebHistory } from 'vue-router'
import IngredientesLista from '../views/IngredientesLista.vue'
import IngredienteFormulario from '../views/IngredienteFormulario.vue'
import ProdutosLista from '../views/ProdutosLista.vue'
import ProdutoFormulario from '../views/ProdutoFormulario.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/ingredientes' },
    { path: '/ingredientes', component: IngredientesLista, meta: { abas: true } },
    { path: '/ingredientes/novo', component: IngredienteFormulario },
    { path: '/ingredientes/:id', component: IngredienteFormulario },
    { path: '/produtos', component: ProdutosLista, meta: { abas: true } },
    { path: '/produtos/novo', component: ProdutoFormulario },
    { path: '/produtos/:id', component: ProdutoFormulario },
  ],
})