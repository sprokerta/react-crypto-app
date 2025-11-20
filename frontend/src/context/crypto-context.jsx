import { createContext, useState, useEffect, useContext } from 'react';
import { fakeFetchCrypto, fetchAssets } from '../api';
import { percentDifference } from '../utils';

const CryptoContext = createContext({
    assets: [],
    crypto: [],
    loading: false,
});

export function CryptoContextProvider({ children }) {
    const [loading, setLoading] = useState(false);
    const [crypto, setCrypto] = useState([]);
    const [assets, setAssets] = useState([]);

    function mapAssets(assetList, cryptoList) {
        return assetList.map((asset) => {
            const coin = cryptoList.find((c) => c.id === asset.id);

            if (!coin) return asset;

            return {
                ...asset,
                grow: asset.price < coin.price,
                growPercent: percentDifference(asset.price, coin.price),
                totalAmount: asset.amount * coin.price,
                totalProfit:
                    asset.amount * coin.price - asset.amount * asset.price,
                name: coin.name,
            };
        });
    }

    useEffect(() => {
        async function preload() {
            setLoading(true);

            const { result } = await fakeFetchCrypto();
            const initialAssets = await fetchAssets();

            setAssets(mapAssets(initialAssets, result));
            setCrypto(result);

            setLoading(false);
        }
        preload();
    }, []);

    function addAsset(newAsset) {
        setAssets((prev) => mapAssets([...prev, newAsset], crypto));
    }

    return (
        <CryptoContext.Provider value={{ assets, crypto, loading, addAsset }}>
            {children}
        </CryptoContext.Provider>
    );
}

export default CryptoContext;

export function useCrypto() {
    return useContext(CryptoContext);
}
