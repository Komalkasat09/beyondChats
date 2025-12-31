import dotenv from 'dotenv';
dotenv.config();

import { fetchOriginalArticles, updateArticleById } from './services/backendService';
import { enhanceArticleWithAI } from './services/aiService';
import { searchGoogle, scrapeArticle } from './services/searchService';
import { Article, ReferenceArticle } from './types';
import { logger } from './utils/logger';

// Validate required environment variables
const requiredEnvVars = ['GROQ_API_KEY', 'BACKEND_API_URL'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('❌ Error: Missing required environment variables:');
  missingVars.forEach(varName => {
    console.error(`   - ${varName}`);
  });
  console.error('\n💡 Please set these variables in your .env file');
  if (missingVars.includes('GROQ_API_KEY')) {
    console.error('   Get your free API key from: https://console.groq.com/keys');
  }
  process.exit(1);
}

async function processArticle(article: Article): Promise<void> {
  try {
    logger.info(`\n${'='.repeat(60)}`);
    logger.info(`📰 Processing: ${article.title}`);
    logger.info(`${'='.repeat(60)}\n`);

    // Skip reference search - proceed directly to AI enhancement
    logger.info('🔍 Skipping reference article search...\n');
    const references: ReferenceArticle[] = [];

    // Enhance with AI
    logger.info('🤖 Enhancing article with AI...');
    const enhancedContent = await enhanceArticleWithAI(
      article.title,
      article.content,
      references
    );
    
    logger.info('✅ AI enhancement complete\n');

    // Step 4: Save updated version
    logger.info('💾 Step 4: Saving updated article...');
    const updatedArticle = {
      title: `${article.title} (Enhanced)`,
      slug: `${article.slug}-enhanced`,
      author: article.author,
      publishDate: article.publishDate,
      content: enhancedContent,
      sourceUrl: article.sourceUrl,
      isUpdated: true,
      originalArticleId: article.id,
      references: JSON.stringify(references.map(r => ({ title: r.title, url: r.url })))
    };

    await updateArticleById(article.id, updatedArticle);
    logger.info('✅ Article successfully saved to database\n');
    logger.success(`🎉 Successfully processed: ${article.title}`);

  } catch (error) {
    logger.error(`❌ Error processing article "${article.title}":`, error);
  }
}

async function main() {
  try {
    logger.info('🚀 Starting AI Article Updater...\n');

    // Fetch original articles that haven't been updated
    logger.info('📚 Fetching articles from backend...');
    const articles = await fetchOriginalArticles();
    
    if (articles.length === 0) {
      logger.info('✅ No articles to process. All done!');
      return;
    }
    
    logger.info(`📊 Found ${articles.length} article(s) to process\n`);

    // Process each article
    for (const article of articles) {
      await processArticle(article);
      
      // Add delay between articles to avoid rate limiting
      if (articles.indexOf(article) < articles.length - 1) {
        logger.info('\n⏳ Waiting before processing next article...\n');
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
    }

    logger.success('\n✨ All articles processed successfully!');

  } catch (error) {
    logger.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

// Run the updater
main()
  .then(() => {
    logger.info('\n👋 AI Updater finished!');
    process.exit(0);
  })
  .catch((error) => {
    logger.error('\n💥 Updater crashed:', error);
    process.exit(1);
  });
