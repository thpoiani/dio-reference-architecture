const resposta = await fetch('http://localhost:8080/health');
if (!resposta.ok) {
  process.exit(1);
}
