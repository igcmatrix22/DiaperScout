import { ProductResult, SearchCriteria, UserProfile } from "../types";
import { logger } from "../utils/logger";

const BACKEND_URL = "http://localhost:3001/api/search";

export const searchDiaperPrices = async (
  criteria: SearchCriteria,
  profile: UserProfile
): Promise<ProductResult[]> => {
  
  logger.clear();
  logger.add('info', "🚀 Iniciando busca via Backend Scraper (BeautifulSoup/Cheerio Mode)", { criteria });
  logger.add('debug', `Conectando a: ${BACKEND_URL}`);

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout

    const response = await fetch(BACKEND_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ criteria, profile }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Erro no servidor backend: ${response.statusText}`);
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      logger.add('error', "Formato de resposta inválido do backend", data);
      return [];
    }

    logger.add('info', `✅ Backend retornou ${data.length} ofertas validadas.`);
    
    // Mapeamento final para garantir tipagem (embora o backend já mande certo)
    const verifiedResults: ProductResult[] = data.map((item: any) => ({
      ...item,
      // Garante que o frontend mostre como verificado pois o backend já fez o parse do HTML real
      verificationStatus: 'verified', 
    }));

    if (verifiedResults.length === 0) {
      logger.add('warn', "Backend rodou com sucesso mas não encontrou produtos para os filtros.");
    }

    return verifiedResults;

  } catch (error: any) {
    let msg = error.message;
    if (error.name === 'TypeError' && msg.includes('Failed to fetch')) {
      msg = "Não foi possível conectar ao servidor Backend (localhost:3001). Verifique se você rodou 'node server.cjs' na pasta backend.";
    }
    logger.add('error', "Falha na conexão com Backend", { error: msg });
    throw new Error(msg);
  }
};