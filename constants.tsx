
import { Asset } from './types';

export const DISTRICTS = ['南山区', '福田区', '宝安区', '龙华区', '罗湖区', '龙岗区'];
export const ASSET_TYPES = ['住宅', '商业', '工业'];

export const MOCK_ASSETS: Asset[] = [
  {
    id: '1',
    title: '南山区后海滨路实物资产获取项目',
    location: '深圳市南山区后海滨路',
    district: '南山区',
    type: '住宅',
    area: 125,
    startingPrice: 850, 
    appraisalPrice: 1200, 
    netFinancingSpace: 1.5,
    estimatedPeriod: '30-45天',
    url: '#',
    advantage: '核心地段权属清晰，银行准入评分高，变现性极佳。',
    riskTip: '建议核实当前租赁权存续状态。',
    description: '本项目位于后海核心商务区辐射带，为精装修高端住宅实物资产，具备完整的物权凭证，可直接进行权属转让。',
    // Added missing riskLevel property as required by Asset interface
    riskLevel: '低'
  },
  {
    id: '2',
    title: '福田CBD甲级商务中心商业权属交易',
    location: '深圳市福田区福华一路',
    district: '福田区',
    type: '商业',
    area: 280,
    startingPrice: 1500,
    appraisalPrice: 2200,
    netFinancingSpace: 3.2,
    estimatedPeriod: '45-60天',
    url: '#',
    advantage: '地段稀缺，带稳定租约，是企业资产配置的优质标的。',
    riskTip: '需关注商业地产信贷政策的实时波动。',
    description: '位于福田金融中心核心地带，商业用途清晰，无历史遗留产权纠纷，属于典型的优质存量资产物权转让项目。',
    // Added missing riskLevel property as required by Asset interface
    riskLevel: '中'
  },
  {
    id: '3',
    title: '宝安石岩智造产业园实物厂房项目',
    location: '深圳市宝安区石岩街道',
    district: '宝安区',
    type: '工业',
    area: 1200,
    startingPrice: 2200,
    appraisalPrice: 3000,
    netFinancingSpace: 4.5,
    estimatedPeriod: '40-55天',
    url: '#',
    advantage: '符合产业准入导向，生产性空间权属独立。',
    riskTip: '需配合当地产业办进行受让人资格审核。',
    description: '标准工业厂房，具备独立的房产证明，结构稳固，电力及环保配套齐全，可立即投入生产经营。',
    // Added missing riskLevel property as required by Asset interface
    riskLevel: '低'
  },
  {
    id: '4',
    title: '龙华红山配套成熟住宅物权直转',
    location: '深圳市龙华区民繁路',
    district: '龙华区',
    type: '住宅',
    area: 89,
    startingPrice: 520,
    appraisalPrice: 780,
    netFinancingSpace: 1.2,
    estimatedPeriod: '25-35天',
    url: '#',
    advantage: '低总价、高流转，评估值稳步提升。',
    riskTip: '同区域对标项目较多，需精准把握获取成本。',
    description: '地铁口成熟社区住宅资产，权属无争议，周边配套极端完善，具备极高的居住及抵押融资价值。',
    // Added missing riskLevel property as required by Asset interface
    riskLevel: '中'
  }
];
