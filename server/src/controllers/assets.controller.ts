import { Request, Response } from 'express';
import { Asset, AssetPrice } from '../models';
import { Op } from 'sequelize';

export const getAllAssets = async (_req: Request, res: Response): Promise<void> => {
  try {
    const assets = await Asset.findAll({
      order: [['symbol', 'ASC']]
    });

    res.json(assets);
    return;
  } catch (error) {
    console.error('Ошибка при получении активов:', error);
    res.status(500).json({ error: 'Ошибка при получении активов' });
    return;
  }
};

export const getAssetById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const asset = await Asset.findByPk(id);
    if (!asset) {
      res.status(404).json({ error: 'Актив не найден' });
      return;
    }

    res.json(asset);
    return;
  } catch (error) {
    console.error('Ошибка при получении актива:', error);
    res.status(500).json({ error: 'Ошибка при получении актива' });
    return;
  }
};

export const getAssetHistory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { assetId } = req.query;
    const from = req.query.from ? new Date(req.query.from as string) : new Date(Date.now() - 24 * 60 * 60 * 1000);
    const to = req.query.to ? new Date(req.query.to as string) : new Date();

    const where: any = {
      timestamp: {
        [Op.between]: [from, to]
      }
    };

    if (assetId) {
      where.assetId = assetId;
    }

    const history = await AssetPrice.findAll({
      where,
      include: [
        {
          model: Asset,
          as: 'asset',
          attributes: ['id', 'symbol', 'name', 'type']
        }
      ],
      order: [['timestamp', 'ASC']],
      limit: 1000 
    });

    res.json(history);
    return;
  } catch (error) {
    console.error('Ошибка при получении истории:', error);
    res.status(500).json({ error: 'Ошибка при получении истории цен' });
    return;
  }
};

