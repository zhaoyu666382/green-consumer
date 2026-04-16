import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Register from '../views/Register.vue'
import Home from '../views/Home.vue'

import Products from '../views/Products.vue'
import ProductDetail from '../views/ProductDetail.vue'
import Recommend from '../views/Recommend.vue'
import PestDetect from '../views/PestDetect.vue'
import AgriTourism from '../views/AgriTourism.vue'
import Trace from '../views/Trace.vue'
import Orders from '../views/Orders.vue'
import OrderDetail from '../views/OrderDetail.vue'

const ROLE = 'consumer'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/login' },
    { path: '/login', name: 'login', component: Login },
    { path: '/register', name: 'register', component: Register, props: { role: ROLE } },

    { path: '/home', name: 'home', component: Home, meta: { requiresAuth: true, role: ROLE } },

    { path: '/products', name: 'products', component: Products, meta: { requiresAuth: true, role: ROLE } },
    { path: '/products/:id', name: 'productDetail', component: ProductDetail, meta: { requiresAuth: true, role: ROLE } },

    { path: '/recommend', name: 'recommend', component: Recommend, meta: { requiresAuth: true, role: ROLE } },
    { path: '/pest', name: 'pest', component: PestDetect, meta: { requiresAuth: true, role: ROLE } },
    { path: '/agritourism', name: 'agritourism', component: AgriTourism, meta: { requiresAuth: true, role: ROLE } },

    { path: '/trace', name: 'trace', component: Trace, meta: { requiresAuth: true, role: ROLE } },

    { path: '/orders', name: 'orders', component: Orders, meta: { requiresAuth: true, role: ROLE } },
    { path: '/orders/:id', name: 'orderDetail', component: OrderDetail, meta: { requiresAuth: true, role: ROLE } },
  ]
})

router.beforeEach((to, _from, next) => {
  const isLogin = localStorage.getItem('isLogin')
  const userRole = localStorage.getItem('userRole')

  if (to.meta.requiresAuth) {
    if (!isLogin) return next('/login')
    if (userRole !== to.meta.role) return next('/login')
  }
  next()
})

export default router
