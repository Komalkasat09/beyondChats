import axios from 'axios';
import * as cheerio from 'cheerio';
import { logger } from '../utils/logger';

const FIRECRAWL_API_KEY = process.env.FIRECRAWL_API_KEY;
const FIRECRAWL_BASE_URL = 'https://api.firecrawl.dev/v0';

interface SearchResult {
  title: string;
  url: string;
  snippet?: string;
}

export async function searchGoogle(query: string): Promise<SearchResult[]> {
  try {
    if (!FIRECRAWL_API_KEY) {
      logger.warn('⚠️  FIRECRAWL_API_KEY not set, using fallback search');
      return fallbackSearch(query);
    }

    const response = await axios.post(
      `${FIRECRAWL_BASE_URL}/search`,
      {
        query: query,
        limit: parseInt(process.env.MAX_REFERENCE_ARTICLES || '2')
      },
      {
        headers: {
          'Authorization': `Bearer ${FIRECRAWL_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (response.data?.data) {
      return response.data.data.map((item: any) => ({
        title: item.title || 'Untitled',
        url: item.url,
        snippet: item.snippet || ''
      }));
    }

    return fallbackSearch(query);

  } catch (error: any) {
    logger.warn(`⚠️  Firecrawl search failed: ${error.message}, using fallback`);
    return fallbackSearch(query);
  }
}

export async function scrapeArticle(url: string): Promise<string | null> {
  try {
    // Try Firecrawl first
    if (FIRECRAWL_API_KEY) {
      try {
        const response = await axios.post(
          `${FIRECRAWL_BASE_URL}/scrape`,
          {
            url: url,
            formats: ['markdown']
          },
          {
            headers: {
              'Authorization': `Bearer ${FIRECRAWL_API_KEY}`,
              'Content-Type': 'application/json'
            }
          }
        );

        if (response.data?.data?.markdown) {
          return response.data.data.markdown;
        }
      } catch (error) {
        logger.warn(`⚠️  Firecrawl scrape failed for ${url}, trying direct fetch`);
      }
    }

    // Fallback to direct scraping
    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ArticleBot/1.0)'
      }
    });

    const $ = cheerio.load(response.data);
    
    // Remove unwanted elements
    $('script, style, nav, header, footer, aside, .advertisement, .ad').remove();
    
    // Try to find main content
    const mainContent = 
      $('article').text() ||
      $('main').text() ||
      $('.post-content').text() ||
      $('.article-content').text() ||
      $('body').text();

    return mainContent.trim().substring(0, 10000);

  } catch (error: any) {
    logger.error(`Error scraping ${url}:`, error.message);
    return null;
  }
}

async function fallbackSearch(query: string): Promise<SearchResult[]> {
  try {
    // Simple DuckDuckGo HTML scraping as fallback
    const response = await axios.get(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ArticleBot/1.0)'
      }
    });

    const $ = cheerio.load(response.data);
    const results: SearchResult[] = [];

    $('.result').slice(0, 3).each((_, element) => {
      const $result = $(element);
      const title = $result.find('.result__title').text().trim();
      const url = $result.find('.result__url').attr('href') || '';
      const snippet = $result.find('.result__snippet').text().trim();

      if (title && url) {
        results.push({ title, url, snippet });
      }
    });

    return results;

  } catch (error) {
    logger.error('Fallback search also failed:', error);
    return [];
  }
}
