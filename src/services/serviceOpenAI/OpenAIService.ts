import OpenAI from 'openai';
import { getJson } from 'serpapi';
import { DynamicTool } from 'langchain/tools';
import * as functionProperties from '../../libs/functionCallingProperties.json';

class OpenAIService {
    private openai: OpenAI;

    private serpApiKey;

    constructor() {
        this.openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });
        this.serpApiKey = process.env.SERPAPI_KEY;
    }

    public chatComplete(messages) {
        const seed = Math.floor(Math.random() * 100) + 1;
        return this.openai.chat.completions.create({
            model: 'gpt-4',
            messages,
            seed,
            top_p: 1,
            frequency_penalty: 0,
            presence_penalty: 0,
            temperature: 1.1,
        });
    }

    public async chatCompleteFunctionCalling(messages, functions = []) {
        return this.openai.chat.completions.create({
            model: 'gpt-4-0613',
            messages,
            temperature: 0,
            functions,
            function_call: { name: 'createCourse' },
        });
    }

    public async* chatCompleteStream(messages) {
        const stream = await this.openai.chat.completions.create({
            model: 'gpt-4',
            messages,
            top_p: 1,
            temperature: 0,
            frequency_penalty: 0,
            presence_penalty: 0,
            stream: true,
        });

        // eslint-disable-next-line no-restricted-syntax
        for await (const part of stream) {
            const { delta } = part.choices[0];
            if (delta.content !== undefined) {
                yield `data: ${JSON.stringify({ content: delta.content })}\n\n`;
            }
        }
    }

    public async* chatCompleteStreamV1(messages) {
        const stream = await this.openai.chat.completions.create({
            model: 'gpt-4',
            messages,
            top_p: 1,
            temperature: 0,
            frequency_penalty: 0,
            presence_penalty: 0,
            stream: true,
        });

        let streamData = '';
        // eslint-disable-next-line no-restricted-syntax
        for await (const part of stream) {
            const { delta } = part.choices[0];
            if (delta.content !== undefined) {
                streamData += delta.content;
                yield `data: ${JSON.stringify({ content: delta.content })}\n\n`;
            }
        }
        yield { streamData };
    }

    // eslint-disable-next-line class-methods-use-this
    public callingFunction = (functionArgs: any, secondayFunctions: Array<object> = []) => {
        const functiondef = [...secondayFunctions];
        functiondef.push(functionProperties[functionArgs]);
        return functiondef;
    };

    public async getImage(input) {
        const imageArr = [];
        await getJson({
            engine: 'google_images',
            q: `site:wikipedia.org ${input}`,
            api_key: this.serpApiKey,
            device: 'tablet',
            isz: 'm',
        }, (json) => {
            const imageArrArr = json.images_results;
            let imageData;
            if (imageArrArr && imageArrArr.length > 0) {
                // eslint-disable-next-line array-callback-return
                imageData = imageArrArr.map((ele) => {
                    if (ele.original_width < 900 && ele.original_height < 600) {
                        imageArr.push(ele.original);
                    }
                });
            } else {
                imageArr.push('');
            }
            return imageData;
        });
        return imageArr.slice(0, 5).join(', ');
    }

    public getImages() {
        return new DynamicTool({
            name: 'getImages',
            description: 'Call this to fetch images from the web, input should be the description of the image',
            func: async (input) => {
                try {
                    const imageArr = [];
                    await getJson({
                        engine: 'google_images',
                        q: `site:wikipedia.org ${input}`,
                        api_key: this.serpApiKey,
                    }, (json) => {
                        const imageArrArr = json.images_results;
                        let imageData;
                        if (imageArrArr && imageArrArr.length > 0) {
                            // eslint-disable-next-line array-callback-return
                            imageData = imageArrArr.map((ele) => {
                                if (ele.original_width < 900 && ele.original_height < 600) {
                                    imageArr.push(ele.original);
                                }
                            });
                        } else {
                            imageArr.push('');
                        }
                        return imageData;
                    });
                    return imageArr.slice(0, 5).join(', ');
                } catch (e) {
                    console.error(e);
                    return '';
                }
            },
        });
    }

    public async getVideos(input) {
        const vidsData = [];
        await getJson({
            engine: 'youtube',
            search_query: input,
            api_key: this.serpApiKey,
        }, (json) => {
            const vidsDataArr = json.video_results;
            // eslint-disable-next-line array-callback-return
            const videoData = vidsDataArr.map((ele) => {
                vidsData.push(ele.link);
            });
            return videoData;
        });
        return vidsData.slice(0, 5).join(', ');
    }

    public async createEmbedding(text) {
        const embeddingResponse = await this.openai.embeddings.create({
            input: text,
            model: 'text-embedding-ada-002',
        });
        const { embedding } = embeddingResponse.data[0];

        return embedding;
    }
}

export default OpenAIService;
