import axios from 'axios';
import * as cheerio from 'cheerio';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();
const BASE_URL = 'https://beyondchats.com/blogs';

interface Article {
  title: string;
  slug: string;
  author: string | null;
  publishDate: Date | null;
  content: string;
  sourceUrl: string;
}

async function getLastPageNumber(): Promise<number> {
  try {
    const response = await axios.get(BASE_URL);
    const $ = cheerio.load(response.data);
    
    let lastPage = 1;
    $('.pagination a').each((_, element) => {
      const pageText = $(element).text().trim();
      const pageNum = parseInt(pageText);
      if (!isNaN(pageNum) && pageNum > lastPage) {
        lastPage = pageNum;
      }
    });
    
    return lastPage;
  } catch (error) {
    console.error('Error getting last page:', error);
    return 1;
  }
}

async function scrapeArticlesFromPage(pageNum: number): Promise<Article[]> {
  try {
    const url = pageNum === 1 ? BASE_URL : `${BASE_URL}?page=${pageNum}`;
    console.log(`\n📄 Fetching page ${pageNum}: ${url}`);
    
    const response = await axios.get(url);
    const $ = cheerio.load(response.data);
    
    const articles: Article[] = [];
    
    $('.article-card, .blog-post-card, article').each((_, element) => {
      const $article = $(element);
      
      const title = $article.find('h2, h3, .article-title, .post-title').first().text().trim();
      const link = $article.find('a').first().attr('href');
      const author = $article.find('.author, .author-name').text().trim() || null;
      const dateText = $article.find('.date, .publish-date, time').text().trim();
      
      if (title && link) {
        const fullUrl = link.startsWith('http') ? link : `https://beyondchats.com${link}`;
        const slug = link.split('/').pop() || title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        
        let publishDate: Date | null = null;
        if (dateText) {
          const parsed = new Date(dateText);
          if (!isNaN(parsed.getTime())) {
            publishDate = parsed;
          }
        }
        
        articles.push({
          title,
          slug,
          author,
          publishDate,
          content: `Content from ${title}`,
          sourceUrl: fullUrl
        });
      }
    });
    
    console.log(`   Found ${articles.length} article(s) on page ${pageNum}`);
    return articles;
  } catch (error) {
    console.error(`Error scraping page ${pageNum}:`, error);
    return [];
  }
}

async function scrapeOldestArticles(count: number = 5): Promise<void> {
  try {
    console.log('🔍 Starting to scrape oldest articles from BeyondChats blog...\n');
    
    const lastPage = await getLastPageNumber();
    console.log(`📄 Last page is: ${lastPage}\n`);
    
    const oldestArticles: Article[] = [];
    
    // Start from the last page and work backwards
    for (let page = lastPage; page >= 1 && oldestArticles.length < count; page--) {
      const articlesOnPage = await scrapeArticlesFromPage(page);
      
      // Add articles from this page
      for (const article of articlesOnPage) {
        if (oldestArticles.length < count) {
          oldestArticles.push(article);
        } else {
          break;
        }
      }
      
      // Small delay between requests
      if (page > 1) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    console.log(`\n📝 Found ${oldestArticles.length} oldest articles to save\n`);
    
    // Save to database
    let savedCount = 0;
    let skippedCount = 0;
    
    for (const article of oldestArticles) {
      try {
        const existing = await prisma.article.findFirst({
          where: {
            OR: [
              { sourceUrl: article.sourceUrl },
              { slug: article.slug }
            ]
          }
        });
        
        if (existing) {
          console.log(`⏭️  Skipped (already exists): ${article.title}`);
          skippedCount++;
          continue;
        }
        
        await prisma.article.create({
          data: article
        });
        
        console.log(`✅ Saved: ${article.title}`);
        savedCount++;
      } catch (error) {
        console.error(`❌ Error saving article "${article.title}":`, error);
      }
    }
    
    console.log(`\n📊 Summary: ${savedCount} saved, ${skippedCount} skipped (duplicates)`);
    
  } catch (error) {
    console.error('❌ Error during scraping:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run scraper
scrapeOldestArticles(5)
  .then(() => {
    console.log('\n✅ Scraping completed!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Scraping failed:', error);
    process.exit(1);
  });
