
const FOLDER_ID = PropertiesService.getScriptProperties().getProperty("APPLE_FOLDER_ID");

function doPost(e) {
  const lock = LockService.getScriptLock();

  try {
    const body = JSON.parse(e.postData.contents);
    const token = PropertiesService
      .getScriptProperties()
      .getProperty("API_TOKEN");

    if (!token || body.token !== token) {
      return resposta({
        sucesso: false,
        erro: "Acesso negado"
      });
    }

    if (
      typeof body.arquivo !== "string" ||
      typeof body.nome !== "string" ||
      !/^AppleHealth_\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}\.zip$/.test(body.nome)
    ) {
      throw new Error("Arquivo invalido");
    }

    const bytes = Utilities.base64Decode(body.arquivo);

    if (
      bytes.length < 4 ||
      bytes.length > 20 * 1024 * 1024 ||
      bytes[0] !== 80 ||
      bytes[1] !== 75 ||
      bytes[2] !== 3 ||
      bytes[3] !== 4
    ) {
      throw new Error("ZIP invalido ou acima do limite");
    }

    lock.waitLock(10000);

    const pasta = DriveApp.getFolderById(FOLDER_ID);

    if (pasta.getFilesByName(body.nome).hasNext()) {
      return resposta({
        sucesso: true,
        duplicado: true,
        nome: body.nome
      });
    }

    const blob = Utilities.newBlob(
      bytes,
      "application/zip",
      body.nome
    );

    const arquivo = pasta.createFile(blob);

    return resposta({
      sucesso: true,
      nome: arquivo.getName(),
      tamanho: arquivo.getSize(),
      id: arquivo.getId()
    });

  } catch (erro) {
    return resposta({
      sucesso: false,
      erro: String(erro.message)
    });
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function resposta(dados) {
  return ContentService
    .createTextOutput(JSON.stringify(dados))
    .setMimeType(ContentService.MimeType.JSON);
}
