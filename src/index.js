export default {
  async fetch(request) {
    // Permite CORS
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }

    try {
      const { docx_base64 } = await request.json();

      if (!docx_base64) {
        return new Response(
          JSON.stringify({ error: "docx_base64 é obrigatório" }),
          {
            status: 400,
            headers: { "Content-Type": "application/json" },
          },
        );
      }

      // Decodifica base64
      const docxBytes = Uint8Array.from(atob(docx_base64), (c) =>
        c.charCodeAt(0),
      );

      // Processa ZIP manualmente (DOCX é um ZIP)
      const resultado = await processarDocx(docxBytes);

      return new Response(JSON.stringify(resultado), {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      });
    } catch (error) {
      return new Response(
        JSON.stringify({
          error: error.message,
          stack: error.stack,
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        },
      );
    }
  },
};

async function processarDocx(docxBytes) {
  // Importa JSZip (disponível no Cloudflare Workers)
  const JSZip = (await import("https://cdn.skypack.dev/jszip")).default;

  const zip = await JSZip.loadAsync(docxBytes);

  let totalSubstituicoes = 0;
  const camposEncontrados = new Set();

  // Processa cada arquivo XML
  for (const [filename, file] of Object.entries(zip.files)) {
    if (
      filename.startsWith("word/") &&
      filename.endsWith(".xml") &&
      !file.dir
    ) {
      let conteudo = await file.async("string");

      // Encontra campos [campo]
      const regex = /\[([a-zA-Z0-9\-_]+)\]/g;
      let match;

      while ((match = regex.exec(conteudo)) !== null) {
        camposEncontrados.add(match[1]);
        totalSubstituicoes++;
      }

      // Substitui [campo] por {{campo}}
      conteudo = conteudo.replace(regex, "{{$1}}");

      // Atualiza no ZIP
      zip.file(filename, conteudo);
    }
  }

  // Gera novo DOCX
  const novoDocxBytes = await zip.generateAsync({ type: "uint8array" });

  // Converte para base64
  const novoDocxBase64 = btoa(String.fromCharCode(...novoDocxBytes));

  return {
    docx_base64: novoDocxBase64,
    total_substituicoes: totalSubstituicoes,
    campos_unicos: camposEncontrados.size,
    campos_encontrados: Array.from(camposEncontrados).sort(),
  };
}
