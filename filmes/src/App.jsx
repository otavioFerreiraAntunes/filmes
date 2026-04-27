
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [busca, setBusca] = useState("");
  const [resultados, setResultados] = useState([]);
  const [detalhes, setDetalhes] = useState(null);
  const [mensagem, setMensagem] = useState("");

  useEffect(() => {
    const ultimo = localStorage.getItem("ultimaBusca");
    if (ultimo) setBusca(ultimo);
  }, []);

  async function buscarFilmes() {
    if (!busca.trim()) {
      setMensagem("Por favor, digite o nome de um filme.");
      return;
    }

    localStorage.setItem("ultimaBusca", busca);
    setMensagem("Carregando...");
    setResultados([]);
    setDetalhes(null);

    try {
      const resposta = await fetch(
        `https://imdb.iamidiotareyoutoo.com/search?q=${encodeURIComponent(busca)}`
      );
      const dados = await resposta.json();

      if (!dados.ok || !dados.description || dados.description.length === 0) {
        setMensagem("Nenhum resultado encontrado.");
        return;
      }

      setMensagem("");
      setResultados(dados.description);
    } catch (erro) {
      setMensagem("Erro ao buscar dados. Tente novamente.");
      console.error(erro);
    }
  }

  async function buscarDetalhes(id) {
    if (!id) return;
    setMensagem("Carregando detalhes...");

    try {
      const resposta = await fetch(
        `https://imdb.iamidiotareyoutoo.com/search?tt=${id}`
      );
      const dados = await resposta.json();

      setMensagem("");
      setDetalhes(dados);

      setTimeout(() => {
        document.getElementById("detalhes")?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (erro) {
      setMensagem("Erro ao buscar detalhes.");
      console.error(erro);
    }
  }

  function limpar() {
    setBusca("");
    setResultados([]);
    setDetalhes(null);
    setMensagem("");
  }

  return (
    <div className="app">
      <h1>🎬 Preg<span>Oscar's</span></h1>
      <p className="subtitulo">Seu portal de busca de filmes e séries</p>

      <div className="area-busca">
        <input
          type="text"
          placeholder="Digite o nome do filme..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && buscarFilmes()}
        />
        <button className="btn-buscar" onClick={buscarFilmes}>Buscar</button>
        <button className="btn-limpar" onClick={limpar}>Limpar</button>
      </div>

      {mensagem && <p className="mensagem">{mensagem}</p>}

      {detalhes && (
        <div className="detalhes" id="detalhes">
          <img
            src={detalhes.image || "https://via.placeholder.com/150x220?text=Sem+Imagem"}
            alt={detalhes.name}
            onError={(e) => (e.target.src = "https://via.placeholder.com/150x220?text=Sem+Imagem")}
          />
          <h2>{detalhes.name || detalhes["#TITLE"] || "Sem título"}</h2>
          <p><strong>Sinopse:</strong> {detalhes.description || "Sem descrição disponível."}</p>
          {detalhes.url && (
            <p><a href={detalhes.url} target="_blank" rel="noreferrer">Ver no IMDb</a></p>
          )}
          <div className="clear"></div>
        </div>
      )}

      <div className="resultados">
        {resultados.map((item) => (
          <div
            className="card"
            key={item["#IMDB_ID"]}
            onClick={() => buscarDetalhes(item["#IMDB_ID"])}
          >
            <img
              src={item["#IMG_POSTER"] || "https://via.placeholder.com/160x220?text=Sem+Poster"}
              alt={item["#TITLE"]}
              onError={(e) => (e.target.src = "https://via.placeholder.com/160x220?text=Sem+Poster")}
            />
            <h3>{item["#TITLE"] || "Sem título"}</h3>
            <p>{item["#YEAR"] || "—"}</p>
          </div>
        ))}
      </div>

      <footer>
        <p>Feito com ❤️ por <span>PregOscar's</span></p>
      </footer>
    </div>
  );
}

export default App;
