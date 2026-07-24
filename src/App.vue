<template>
  <router-view />
</template>

<script>
export default {
  name: 'App'
}
</script>

<style>
/* Reset and Global Staging Styling */
html, body, #app {
  height: 100%;
  margin: 0;
  padding: 0;
  background-color: #0b0c10;
  color: #ffffff;
  font-family: 'Outfit', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Custom premium scrollbar styling */
::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-track {
  background: #12141c;
}
::-webkit-scrollbar-thumb {
  background: #252836;
  border-radius: 3px;
}
::-webkit-scrollbar-thumb:hover {
  background: #ff6b00;
}
</style>
